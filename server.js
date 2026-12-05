require("dotenv").config();

const path = require("node:path");
const { createHash, randomBytes, timingSafeEqual } = require("node:crypto");
const express = require("express");
const cors = require("cors");
const Anthropic = require("@anthropic-ai/sdk");
const db = require("./db");

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const EDUCATIONAL_NOTICE = "Educational use only, not medical advice.";
const MAX_MESSAGE_LENGTH = 1000;
const ADMIN_COOKIE = "forest_healer_admin";
const ADMIN_SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const ADMIN_LOGIN_WINDOW_MS = 15 * 60 * 1000;
const ADMIN_LOGIN_MAX_ATTEMPTS = 5;
const adminSessions = new Map();
const adminLoginAttempts = new Map();

app.use(cors());
app.use(express.json({ limit: "12kb" }));

const listPlants = db.prepare(`
  SELECT id, name, scientific_name, emoji, region, uses, tags,
         cultural_note, ecological_role, growing_tip, caution, source
  FROM plants
`);
const searchPlants = db.prepare(`
  SELECT id, name, scientific_name, emoji, region, uses, tags,
         cultural_note, ecological_role, growing_tip, caution, source
  FROM plants
  WHERE name LIKE @query ESCAPE '\\'
     OR scientific_name LIKE @query ESCAPE '\\'
     OR tags LIKE @query ESCAPE '\\'
     OR region LIKE @query ESCAPE '\\'
     OR uses LIKE @query ESCAPE '\\'
  ORDER BY name
`);
const findPlant = db.prepare(`
  SELECT id, name, scientific_name, emoji, region, uses, tags,
         cultural_note, ecological_role, growing_tip, caution, source
  FROM plants WHERE id = ?
`);
const insertAdminPlant = db.prepare(`
  INSERT INTO plants (
    id, name, scientific_name, emoji, region, uses, tags, cultural_note,
    ecological_role, growing_tip, caution, source
  ) VALUES (
    @id, @name, @scientific_name, @emoji, @region, @uses, @tags, @cultural_note,
    @ecological_role, @growing_tip, @caution, @source
  )
`);
const updateAdminPlant = db.prepare(`
  UPDATE plants SET
    name = @name,
    scientific_name = @scientific_name,
    emoji = @emoji,
    region = @region,
    uses = @uses,
    tags = @tags,
    cultural_note = @cultural_note,
    ecological_role = @ecological_role,
    growing_tip = @growing_tip,
    caution = @caution,
    source = @source
  WHERE id = @id
`);
const deleteAdminPlant = db.prepare("DELETE FROM plants WHERE id = ?");
const listAdminPlants = db.prepare("SELECT * FROM plants ORDER BY name COLLATE NOCASE");

function escapeLike(value) {
  return value.replace(/[\\%_]/g, "\\$&");
}

app.get("/api/plants", (req, res) => {
  const query = typeof req.query.q === "string" ? req.query.q.trim().slice(0, 100) : "";
  const plants = query
    ? searchPlants.all({ query: `%${escapeLike(query)}%` })
    : listPlants.all().sort((a, b) => a.name.localeCompare(b.name));
  res.json({
    plants,
    count: plants.length,
    chat_mode: process.env.ANTHROPIC_API_KEY ? "anthropic" : "local"
  });
});

app.get("/api/plants/:id", (req, res) => {
  const plant = findPlant.get(req.params.id);
  if (!plant) return res.status(404).json({ error: "Plant not found." });
  res.json({ plant });
});

const adminPlantFields = {
  name: 100,
  scientific_name: 180,
  emoji: 24,
  region: 600,
  uses: 1200,
  tags: 500,
  cultural_note: 1200,
  ecological_role: 1200,
  growing_tip: 1200,
  caution: 1200,
  source: 2000
};

function normalizeAdminPlant(body, existing = {}) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Plant details must be sent as a JSON object." };
  }

  const plant = {};
  for (const [field, maximumLength] of Object.entries(adminPlantFields)) {
    const provided = Object.prototype.hasOwnProperty.call(body, field);
    const value = provided ? body[field] : existing[field] ?? "";
    if (typeof value !== "string") return { error: `${field} must be text.` };
    const normalized = value.trim();
    if (normalized.length > maximumLength) {
      return { error: `${field} must be ${maximumLength} characters or fewer.` };
    }
    if (field !== "tags" && !normalized) return { error: `${field} is required.` };
    plant[field] = normalized;
  }
  return { plant };
}

function createPlantId(name) {
  return name.normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function securePasswordMatch(candidate, expected) {
  const candidateDigest = createHash("sha256").update(candidate, "utf8").digest();
  const expectedDigest = createHash("sha256").update(expected, "utf8").digest();
  return timingSafeEqual(candidateDigest, expectedDigest);
}

function getAdminSessionToken(req) {
  const cookieHeader = req.get("cookie") || "";
  const prefix = `${ADMIN_COOKIE}=`;
  const cookie = cookieHeader.split(";").map((part) => part.trim()).find((part) => part.startsWith(prefix));
  if (!cookie) return null;
  const token = cookie.slice(prefix.length);
  const expiresAt = adminSessions.get(token);
  if (!expiresAt || expiresAt <= Date.now()) {
    adminSessions.delete(token);
    return null;
  }
  return token;
}

function requireAdmin(req, res, next) {
  if (!getAdminSessionToken(req)) {
    return res.status(401).json({ error: "Admin login is required." });
  }
  next();
}

function requireSameOrigin(req, res, next) {
  const origin = req.get("origin");
  if (!origin) return next();
  try {
    if (new URL(origin).host !== req.get("host")) {
      return res.status(403).json({ error: "Admin requests must come from this site." });
    }
  } catch (error) {
    return res.status(403).json({ error: "Admin request origin is invalid." });
  }
  next();
}

function setAdminCookie(res, token, maxAgeSeconds) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  res.setHeader("Set-Cookie", `${ADMIN_COOKIE}=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAgeSeconds}${secure}`);
}

app.post("/api/admin/login", requireSameOrigin, (req, res) => {
  const expectedPassword = process.env.ADMIN_PASSWORD;
  if (!expectedPassword) {
    return res.status(503).json({ error: "Admin login is disabled until ADMIN_PASSWORD is configured." });
  }
  const password = req.body?.password;
  if (typeof password !== "string" || !password || password.length > 1024) {
    return res.status(400).json({ error: "Enter a valid admin password." });
  }

  const clientIp = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  for (const [ip, entry] of adminLoginAttempts) {
    if (now - entry.startedAt >= ADMIN_LOGIN_WINDOW_MS) adminLoginAttempts.delete(ip);
  }
  if (!adminLoginAttempts.has(clientIp) && adminLoginAttempts.size >= 2000) {
    adminLoginAttempts.delete(adminLoginAttempts.keys().next().value);
  }
  let attempts = adminLoginAttempts.get(clientIp);
  if (!attempts || now - attempts.startedAt >= ADMIN_LOGIN_WINDOW_MS) {
    attempts = { count: 0, startedAt: now };
  }
  if (attempts.count >= ADMIN_LOGIN_MAX_ATTEMPTS) {
    const retrySeconds = Math.ceil((attempts.startedAt + ADMIN_LOGIN_WINDOW_MS - now) / 1000);
    res.setHeader("Retry-After", String(Math.max(1, retrySeconds)));
    adminLoginAttempts.set(clientIp, attempts);
    return res.status(429).json({ error: "Too many login attempts. Try again later." });
  }

  if (!securePasswordMatch(password, expectedPassword)) {
    attempts.count += 1;
    adminLoginAttempts.set(clientIp, attempts);
    return res.status(401).json({ error: "Incorrect admin password." });
  }

  for (const [session, expiresAt] of adminSessions) {
    if (expiresAt <= now) adminSessions.delete(session);
  }
  if (adminSessions.size >= 256) adminSessions.delete(adminSessions.keys().next().value);
  adminLoginAttempts.delete(clientIp);
  const token = randomBytes(32).toString("base64url");
  adminSessions.set(token, now + ADMIN_SESSION_TTL_MS);
  setAdminCookie(res, token, Math.floor(ADMIN_SESSION_TTL_MS / 1000));
  res.json({ authenticated: true });
});

app.get("/api/admin/session", (req, res) => {
  const authenticated = Boolean(getAdminSessionToken(req));
  res.json({ enabled: Boolean(process.env.ADMIN_PASSWORD), authenticated });
});

app.post("/api/admin/logout", requireSameOrigin, (req, res) => {
  const token = getAdminSessionToken(req);
  if (token) adminSessions.delete(token);
  setAdminCookie(res, "", 0);
  res.json({ authenticated: false });
});

app.get("/api/admin/plants", requireAdmin, (req, res) => {
  res.json({ plants: listAdminPlants.all() });
});

app.post("/api/admin/plants", requireSameOrigin, requireAdmin, (req, res, next) => {
  const { plant, error } = normalizeAdminPlant(req.body);
  if (error) return res.status(400).json({ error });
  const id = createPlantId(plant.name);
  if (!id) return res.status(400).json({ error: "Plant name must include letters or numbers." });
  try {
    insertAdminPlant.run({ ...plant, id });
  } catch (insertError) {
    if (insertError.code === "SQLITE_CONSTRAINT_PRIMARYKEY" || insertError.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({ error: "A plant with that name already exists." });
    }
    return next(insertError);
  }
  res.status(201).json({ plant: { ...plant, id } });
});

app.put("/api/admin/plants/:id", requireSameOrigin, requireAdmin, (req, res, next) => {
  const existing = findPlant.get(req.params.id);
  if (!existing) return res.status(404).json({ error: "Plant not found." });
  const { plant, error } = normalizeAdminPlant(req.body, existing);
  if (error) return res.status(400).json({ error });
  updateAdminPlant.run({ ...plant, id: existing.id });
  res.json({ plant: { ...plant, id: existing.id } });
});

app.delete("/api/admin/plants/:id", requireSameOrigin, requireAdmin, (req, res) => {
  const result = deleteAdminPlant.run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: "Plant not found." });
  res.json({ deleted: true, id: req.params.id });
});

const stopWords = new Set([
  "about", "after", "also", "and", "are", "can", "could", "does", "from",
  "have", "help", "herb", "know", "like", "more", "plant", "plants", "tell",
  "that", "the", "their", "them", "there", "these", "this", "what", "which",
  "with", "would", "your", "traditional", "medicinal"
]);

function findMentionedPlant(message, plants) {
  const words = new Set(
    message.toLowerCase().match(/[a-z][a-z-]{2,}/g)?.filter((word) => !stopWords.has(word)) || []
  );
  if (words.size === 0) return null;

  const ranked = plants.map((plant) => {
    const searchable = [
      plant.name,
      plant.scientific_name,
      plant.tags,
      plant.uses,
      plant.cultural_note,
      plant.ecological_role
    ].join(" ").toLowerCase();
    const plantWords = searchable.match(/[a-z][a-z-]{2,}/g) || [];
    const score = plantWords.reduce((total, word) => total + (words.has(word) && !stopWords.has(word) ? 1 : 0), 0);
    const exactName = message.toLowerCase().includes(plant.name.toLowerCase());
    return { plant, score, exactName };
  }).sort((a, b) => Number(b.exactName) - Number(a.exactName) || b.score - a.score);

  return ranked[0]?.score > 0 ? ranked[0].plant : null;
}

function fallbackReply(message, plants) {
  const query = message.toLowerCase();
  if (/\b(dose|dosage|cure|treat|treatment|symptom|diagnos|medicine for|should i take|safe for me)\b/.test(query)) {
    return `I can't recommend treatments, doses, or personal health decisions. Please speak with a qualified healthcare professional. ${EDUCATIONAL_NOTICE}`;
  }

  const plant = findMentionedPlant(message, plants);
  if (!plant) {
    return `I can help you explore the plants in our garden and their cultural or ecological background. Try asking about Neem, Tulsi, Aloe Vera, Turmeric, or another plant in the library. ${EDUCATIONAL_NOTICE}`;
  }

  return `${plant.name} (${plant.scientific_name}). Region: ${plant.region} Traditional and everyday context: ${plant.uses} Cultural context: ${plant.cultural_note} ${EDUCATIONAL_NOTICE}`;
}

let anthropicClient;
function getAnthropicClient() {
  if (!process.env.ANTHROPIC_API_KEY) return null;
  if (!anthropicClient) anthropicClient = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  return anthropicClient;
}

app.post("/api/chat", async (req, res, next) => {
  const message = req.body?.message;
  if (typeof message !== "string" || !message.trim()) {
    return res.status(400).json({ error: "Please send a non-empty message." });
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    return res.status(413).json({ error: `Messages must be ${MAX_MESSAGE_LENGTH} characters or fewer.` });
  }

  const plants = listPlants.all();
  const client = getAnthropicClient();
  if (!client) {
    return res.json({
      reply: fallbackReply(message.trim(), plants),
      source: "local",
      educational_notice: EDUCATIONAL_NOTICE
    });
  }

  const plantContext = plants.map((plant) => [
    `${plant.name} (${plant.scientific_name})`,
    `Region: ${plant.region}`,
    `Traditional and culinary context: ${plant.uses}`,
    `Cultural note: ${plant.cultural_note}`,
    `Ecological role: ${plant.ecological_role}`,
    `Growing tip: ${plant.growing_tip}`,
    `Caution: ${plant.caution}`,
    `Source references: ${plant.source}`
  ].join("\n")).join("\n\n");

  try {
    const response = await client.messages.create({
      model: "claude-sonnet-5-5",
      max_tokens: 500,
      system: [
        "You are the Forest Healer guide for a college education project.",
        "Answer only questions about medicinal plants and their botanical, cultural, ecological, or gardening context.",
        "If a question is outside that topic, politely say you can only help with medicinal plants.",
        "Use the supplied plant database as your primary context. Do not invent plant facts.",
        "Never diagnose, prescribe, recommend a treatment or dose, or claim a plant cures or prevents disease.",
        `Always end every answer with exactly: ${EDUCATIONAL_NOTICE}`
      ].join(" "),
      messages: [{
        role: "user",
        content: `Plant database:\n${plantContext}\n\nVisitor question: ${message.trim()}`
      }]
    });
    const answer = response.content
      .filter((block) => block.type === "text")
      .map((block) => block.text)
      .join("\n")
      .trim();
    const reply = answer.includes(EDUCATIONAL_NOTICE)
      ? answer
      : `${answer || "I couldn't form a response to that question."} ${EDUCATIONAL_NOTICE}`;
    res.json({ reply, source: "anthropic", educational_notice: EDUCATIONAL_NOTICE });
  } catch (error) {
    console.error("Anthropic chat request failed:", error.message);
    res.status(502).json({
      error: "The AI guide is temporarily unavailable. Please try again shortly.",
      educational_notice: EDUCATIONAL_NOTICE
    });
  }
});

app.use(express.static(path.join(__dirname, "public")));

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  console.error("Request failed:", error.message);
  const status = Number.isInteger(error.status) ? error.status : 500;
  res.status(status).json({ error: status >= 500 ? "The server could not complete the request." : error.message });
});

app.listen(PORT, () => {
  console.log(`Forest Healer is running at http://localhost:${PORT}`);
  if (!process.env.ANTHROPIC_API_KEY) {
    console.log("No Anthropic key found; the local plant guide is enabled.");
  }
});
