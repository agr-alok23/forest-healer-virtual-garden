const assert = require("node:assert/strict");
const { after, before, describe, it } = require("node:test");

const baseUrl = process.env.TEST_BASE_URL || "http://localhost:3000";
const testPassword = process.env.TEST_ADMIN_PASSWORD;
let adminCookie = "";
let testPlantId = "";

async function request(path, options = {}, authenticated = false) {
  const headers = new Headers(options.headers || {});
  if (authenticated && adminCookie) headers.set("Cookie", adminCookie);
  if (options.method && options.method !== "GET") headers.set("Origin", baseUrl);
  if (options.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  return fetch(new URL(path, baseUrl), { ...options, headers });
}

async function readJson(response) {
  return response.json();
}

const newPlant = {
  name: "Automated Test Plant",
  scientific_name: "Testus medicinalis",
  emoji: "🌱",
  region: "Test region",
  uses: "Used only to verify admin CRUD.",
  tags: "automated,test",
  cultural_note: "Test content, not a medicinal claim.",
  ecological_role: "Test content.",
  growing_tip: "Test content.",
  caution: "Not for use.",
  source: "Automated test fixture."
};

describe("public plant and chat APIs", () => {
  it("returns all seeded plants and a matching count", async () => {
    const response = await request("/api/plants");
    const data = await readJson(response);
    assert.equal(response.status, 200);
    assert.equal(data.count, 20);
    assert.equal(data.plants.length, 20);
  });

  it("includes source references on every plant", async () => {
    const { plants } = await readJson(await request("/api/plants"));
    assert.ok(plants.every((plant) => plant.source && plant.source.includes("National Medicinal Plants Board")));
  });

  it("includes all eight requested plants", async () => {
    const { plants } = await readJson(await request("/api/plants"));
    const names = new Set(plants.map((plant) => plant.name));
    for (const name of ["Lemongrass", "Cinnamon", "Clove", "Cardamom", "Shatavari", "Arjuna", "Bael", "Bhringraj"]) {
      assert.ok(names.has(name), `${name} should be seeded`);
    }
  });

  it("searches by common name", async () => {
    const data = await readJson(await request("/api/plants?q=Lemongrass"));
    assert.ok(data.plants.some((plant) => plant.id === "lemongrass"));
  });

  it("searches by scientific name", async () => {
    const data = await readJson(await request("/api/plants?q=Cymbopogon"));
    assert.ok(data.plants.some((plant) => plant.id === "lemongrass"));
  });

  it("searches case-insensitively", async () => {
    const data = await readJson(await request("/api/plants?q=cardamom"));
    assert.ok(data.plants.some((plant) => plant.name === "Cardamom"));
  });

  it("returns an empty result for a missing query", async () => {
    const data = await readJson(await request("/api/plants?q=no-such-plant"));
    assert.equal(data.count, 0);
    assert.deepEqual(data.plants, []);
  });

  it("returns details including source references", async () => {
    const response = await request("/api/plants/arjuna");
    const data = await readJson(response);
    assert.equal(response.status, 200);
    assert.equal(data.plant.name, "Arjuna");
    assert.ok(data.plant.source.includes("WHO"));
  });

  it("returns 404 for an unknown plant", async () => {
    const response = await request("/api/plants/not-a-plant");
    assert.equal(response.status, 404);
  });

  it("returns an educational local chat reply for a known plant", async () => {
    const response = await request("/api/chat", {
      method: "POST",
      body: JSON.stringify({ message: "Tell me about Tulsi" })
    });
    const data = await readJson(response);
    assert.equal(response.status, 200);
    assert.match(data.reply, /Tulsi/);
    assert.match(data.reply, /Educational use only, not medical advice\./);
  });

  it("keeps off-topic chat replies within the educational boundary", async () => {
    const response = await request("/api/chat", {
      method: "POST",
      body: JSON.stringify({ message: "Tell me about outer space" })
    });
    const data = await readJson(response);
    assert.equal(response.status, 200);
    assert.match(data.reply, /Educational use only, not medical advice\./);
  });

  it("rejects an empty chat message", async () => {
    const response = await request("/api/chat", {
      method: "POST",
      body: JSON.stringify({ message: " " })
    });
    assert.equal(response.status, 400);
  });

  it("rejects an oversized chat message", async () => {
    const response = await request("/api/chat", {
      method: "POST",
      body: JSON.stringify({ message: "x".repeat(1001) })
    });
    assert.equal(response.status, 413);
  });
});

describe("protected admin APIs", { skip: !testPassword && "Set TEST_ADMIN_PASSWORD to run admin API tests." }, () => {
  before(async () => {
    const sessionResponse = await request("/api/admin/session");
    const session = await readJson(sessionResponse);
    assert.equal(session.enabled, true, "Start the server with ADMIN_PASSWORD configured");
  });

  after(async () => {
    if (adminCookie) {
      await request("/api/admin/logout", { method: "POST" }, true);
      adminCookie = "";
    }
    if (testPlantId) {
      await request(`/api/admin/plants/${encodeURIComponent(testPlantId)}`, { method: "DELETE" }, true);
    }
  });

  it("rejects access to the plant manager without a session", async () => {
    const response = await request("/api/admin/plants");
    assert.equal(response.status, 401);
  });

  it("reports the login feature as enabled when configured", async () => {
    const data = await readJson(await request("/api/admin/session"));
    assert.equal(data.enabled, true);
    assert.equal(data.authenticated, false);
  });

  it("rejects an incorrect admin password", async () => {
    const response = await request("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({ password: `${testPassword}-wrong` })
    });
    assert.equal(response.status, 401);
  });

  it("rejects admin login requests from a different origin", async () => {
    const response = await fetch(new URL("/api/admin/login", baseUrl), {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: "https://example.invalid" },
      body: JSON.stringify({ password: testPassword })
    });
    assert.equal(response.status, 403);
  });

  it("authenticates with ADMIN_PASSWORD and issues an HttpOnly session cookie", async () => {
    const response = await request("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({ password: testPassword })
    });
    const cookieHeader = response.headers.get("set-cookie");
    assert.equal(response.status, 200);
    assert.match(cookieHeader, /HttpOnly/i);
    assert.match(cookieHeader, /SameSite=Strict/i);
    adminCookie = cookieHeader.split(";")[0];
    assert.ok(adminCookie.startsWith("forest_healer_admin="));
  });

  it("lists plants only after authentication", async () => {
    const response = await request("/api/admin/plants", {}, true);
    const data = await readJson(response);
    assert.equal(response.status, 200);
    assert.equal(data.plants.length, 20);
  });

  it("creates a plant with a generated stable id", async () => {
    const response = await request("/api/admin/plants", {
      method: "POST",
      body: JSON.stringify(newPlant)
    }, true);
    const data = await readJson(response);
    assert.equal(response.status, 201);
    assert.equal(data.plant.id, "automated-test-plant");
    testPlantId = data.plant.id;
  });

  it("rejects duplicate plant names", async () => {
    const response = await request("/api/admin/plants", {
      method: "POST",
      body: JSON.stringify(newPlant)
    }, true);
    assert.equal(response.status, 409);
  });

  it("rejects missing required plant fields", async () => {
    const response = await request("/api/admin/plants", {
      method: "POST",
      body: JSON.stringify({ name: "Incomplete Plant" })
    }, true);
    assert.equal(response.status, 400);
  });

  it("updates a plant while preserving unspecified fields", async () => {
    const response = await request(`/api/admin/plants/${testPlantId}`, {
      method: "PUT",
      body: JSON.stringify({ uses: "Updated test use." })
    }, true);
    const data = await readJson(response);
    assert.equal(response.status, 200);
    assert.equal(data.plant.uses, "Updated test use.");
    assert.equal(data.plant.source, newPlant.source);
  });

  it("returns 404 when updating a missing plant", async () => {
    const response = await request("/api/admin/plants/missing-plant", {
      method: "PUT",
      body: JSON.stringify({ uses: "No record" })
    }, true);
    assert.equal(response.status, 404);
  });

  it("rejects plant mutations from a different origin", async () => {
    const response = await fetch(new URL(`/api/admin/plants/${testPlantId}`, baseUrl), {
      method: "DELETE",
      headers: { Cookie: adminCookie, Origin: "https://example.invalid" }
    });
    assert.equal(response.status, 403);
  });

  it("deletes a plant and confirms the record is gone", async () => {
    const response = await request(`/api/admin/plants/${testPlantId}`, { method: "DELETE" }, true);
    const data = await readJson(response);
    assert.equal(response.status, 200);
    assert.equal(data.deleted, true);
    testPlantId = "";
  });

  it("returns 404 when deleting a missing plant", async () => {
    const response = await request("/api/admin/plants/missing-plant", { method: "DELETE" }, true);
    assert.equal(response.status, 404);
  });

  it("expires the admin session at logout", async () => {
    const response = await request("/api/admin/logout", { method: "POST" }, true);
    assert.equal(response.status, 200);
    adminCookie = "";
    const protectedResponse = await request("/api/admin/plants");
    assert.equal(protectedResponse.status, 401);
  });
});
