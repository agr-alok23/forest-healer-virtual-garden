const EDUCATIONAL_NOTICE = "Educational use only, not medical advice.";
const plantGrid = document.querySelector("#plant-grid");
const gardenPlants = document.querySelector("#garden-plants");
const searchInput = document.querySelector("#plant-search");
const resultCount = document.querySelector("#results-count");
const emptyState = document.querySelector("#empty-state");
const loadError = document.querySelector("#load-error");
const favoritesFilter = document.querySelector("#favorites-filter");
const favoriteCount = document.querySelector("#favorite-count");
const dialog = document.querySelector("#plant-dialog");
const downloadProfileButton = document.querySelector("#download-profile");
const toast = document.querySelector("#toast");
const chatMessages = document.querySelector("#chat-messages");
const chatInput = document.querySelector("#chat-input");
const gardenScene = document.querySelector(".garden-scene");
const sceneModeToggle = document.querySelector("#scene-mode-toggle");
const backToTop = document.querySelector("#back-to-top");
const favoritesKey = "forest-healer-favorites-v2";
const gardenPositions = [
  [9, 17], [25, 16], [41, 18], [57, 17], [73, 16], [89, 17],
  [17, 47], [34, 48], [51, 47], [68, 47], [83, 47], [95, 46]
];
let allPlants = [];
let activePlantProfile = null;
let favorites = loadFavorites();
let showFavorites = false;
let searchTimer;
let toastTimer;
let cardObserver;
let confettiTimer;

function loadFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(favoritesKey) || "[]");
    return new Set(Array.isArray(saved) ? saved.filter((id) => typeof id === "string") : []);
  } catch (error) {
    console.warn("Could not read saved plants from this browser.", error);
    return new Set();
  }
}

function saveFavorites() {
  try {
    localStorage.setItem(favoritesKey, JSON.stringify([...favorites]));
  } catch (error) {
    console.warn("Could not save plants in this browser.", error);
    showToast("Your browser couldn't save this favourite.");
  }
}

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2300);
}

function addPlantCard(plant) {
  const article = createElement("article", "plant-card");
  const visual = createElement("div", "plant-card-image");
  const emoji = createElement("span", "plant-emoji", plant.emoji);
  emoji.setAttribute("aria-hidden", "true");
  visual.append(emoji);

  const tag = createElement("span", "plant-tag", plant.region.split(/[.;]/)[0]);
  visual.append(tag);

  const favorite = createElement("button", `favorite-button${favorites.has(plant.id) ? " is-favorite" : ""}`, favorites.has(plant.id) ? "♥" : "♡");
  favorite.type = "button";
  favorite.dataset.favorite = plant.id;
  favorite.setAttribute("aria-label", `${favorites.has(plant.id) ? "Remove" : "Add"} ${plant.name} ${favorites.has(plant.id) ? "from" : "to"} saved plants`);
  favorite.setAttribute("aria-pressed", String(favorites.has(plant.id)));
  visual.append(favorite);

  const body = createElement("div", "plant-card-body");
  body.append(createElement("h3", "", plant.name));
  body.append(createElement("p", "plant-latin", plant.scientific_name));

  const footer = createElement("div", "plant-card-footer");
  footer.append(createElement("span", "", plant.uses));
  const details = createElement("button", "details-link", "Explore ↗");
  details.type = "button";
  details.dataset.details = plant.id;
  details.setAttribute("aria-label", `Explore ${plant.name} details`);
  footer.append(details);
  body.append(footer);
  article.append(visual, body);
  return article;
}

function renderGarden(plants) {
  gardenPlants.replaceChildren();
  plants.forEach((plant, index) => {
    const button = createElement("button", "garden-plant");
    button.type = "button";
    button.dataset.details = plant.id;
    button.setAttribute("aria-label", `Open ${plant.name} details`);
    button.dataset.tooltip = plant.name;
    button.style.setProperty("--plant-x", `${gardenPositions[index % gardenPositions.length][0]}%`);
    button.style.setProperty("--plant-y", `${gardenPositions[index % gardenPositions.length][1]}%`);
    button.style.setProperty("--sway-delay", `${-index * 0.21}s`);
    button.append(createElement("span", "garden-plant-emoji", plant.emoji));
    button.append(createElement("span", "garden-plant-name", plant.name));
    gardenPlants.append(button);
  });
}

function renderPlants(plants) {
  const visible = showFavorites ? plants.filter((plant) => favorites.has(plant.id)) : plants;
  const cards = visible.map(addPlantCard);
  plantGrid.replaceChildren(...cards);
  if ("IntersectionObserver" in window) {
    cardObserver ??= new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    cards.forEach((card) => cardObserver.observe(card));
  } else {
    cards.forEach((card) => card.classList.add("is-visible"));
  }
  resultCount.textContent = `${visible.length} ${visible.length === 1 ? "plant" : "plants"}`;
  emptyState.hidden = visible.length > 0;
  favoriteCount.textContent = String(favorites.size);
  favoritesFilter.setAttribute("aria-pressed", String(showFavorites));
}

async function fetchPlants(query = "") {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  const response = await fetch(`/api/plants${params.size ? `?${params}` : ""}`);
  if (!response.ok) throw new Error(`Plant library request failed (${response.status}).`);
  const data = await response.json();
  if (!Array.isArray(data.plants)) throw new Error("The plant library returned an unexpected response.");
  return data.plants;
}

async function loadPlantLibrary() {
  try {
    allPlants = await fetchPlants();
    renderPlants(allPlants);
    renderGarden(allPlants);
    document.querySelector("#plant-total").textContent = `${allPlants.length} plants`;
    const totalPlantsStat = document.querySelector("#stat-total-plants");
    totalPlantsStat.dataset.count = String(allPlants.length);
    totalPlantsStat.textContent = String(allPlants.length);
    loadError.hidden = true;
  } catch (error) {
    console.error(error);
    plantGrid.replaceChildren();
    resultCount.textContent = "Library unavailable";
    loadError.textContent = "We couldn't load the plant library. Check that the server is running, then refresh.";
    loadError.hidden = false;
  }
}

async function openPlantDetails(id) {
  try {
    const response = await fetch(`/api/plants/${encodeURIComponent(id)}`);
    if (!response.ok) throw new Error(`Plant details request failed (${response.status}).`);
    const { plant } = await response.json();
    activePlantProfile = plant;
    document.querySelector("#dialog-emoji").textContent = plant.emoji;
    document.querySelector("#dialog-region").textContent = plant.region;
    document.querySelector("#dialog-title").textContent = plant.name;
    document.querySelector("#dialog-scientific").textContent = plant.scientific_name;
    document.querySelector("#dialog-uses").textContent = plant.uses;
    document.querySelector("#dialog-culture").textContent = plant.cultural_note;
    document.querySelector("#dialog-ecology").textContent = plant.ecological_role;
    document.querySelector("#dialog-growing").textContent = plant.growing_tip;
    document.querySelector("#dialog-caution").textContent = plant.caution;
    document.querySelector("#dialog-source").textContent = plant.source;
    dialog.showModal();
  } catch (error) {
    console.error(error);
    showToast("We couldn't load that plant's details. Please try again.");
  }
}

function pdfSafeText(value) {
  return String(value ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function wrapPdfText(value, limit = 86) {
  const words = pdfSafeText(value).split(" ").filter(Boolean);
  const lines = [];
  let line = "";

  words.forEach((word) => {
    let remaining = word;
    while (remaining.length > limit) {
      if (line) {
        lines.push(line);
        line = "";
      }
      lines.push(remaining.slice(0, limit));
      remaining = remaining.slice(limit);
    }
    if (line && `${line} ${remaining}`.length > limit) {
      lines.push(line);
      line = remaining;
    } else {
      line = line ? `${line} ${remaining}` : remaining;
    }
  });
  if (line) lines.push(line);
  return lines.length ? lines : [""];
}

function escapePdfText(value) {
  return value.replace(/[\\()]/g, "\\$&");
}

function buildPlantProfilePdf(plant) {
  const contentLines = [];
  const appendSection = (text, fontSize = 10) => {
    wrapPdfText(text).forEach((line, index) => {
      contentLines.push({ text: line, fontSize: index === 0 ? fontSize : 10 });
    });
    contentLines.push({ text: "", fontSize: 8 });
  };

  appendSection("FOREST HEALER - PLANT PROFILE", 17);
  appendSection("Where traditional medicine meets technology", 10);
  appendSection(`Plant: ${plant.name}`, 13);
  appendSection(`Scientific name: ${plant.scientific_name}`);
  appendSection(`Region: ${plant.region}`);
  appendSection(`Traditional and everyday uses: ${plant.uses}`);
  appendSection(`Cultural note: ${plant.cultural_note}`);
  appendSection(`Ecological role: ${plant.ecological_role}`);
  appendSection(`Growing tip: ${plant.growing_tip}`);
  appendSection(`Caution: ${plant.caution}`);
  appendSection(`Source references: ${plant.source}`);
  appendSection(EDUCATIONAL_NOTICE, 9);

  const pages = [[]];
  let y = 744;
  contentLines.forEach((line) => {
    const lineHeight = line.fontSize >= 16 ? 25 : line.fontSize >= 13 ? 21 : 15;
    if (y < 48) {
      pages.push([]);
      y = 744;
    }
    pages[pages.length - 1].push({ ...line, y });
    y -= lineHeight;
  });

  const fontId = 3 + pages.length * 2;
  const objects = [];
  const pageIds = pages.map((_, index) => 3 + index * 2);
  objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";
  objects[2] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pages.length} >>`;

  pages.forEach((pageLines, index) => {
    const pageId = pageIds[index];
    const contentId = pageId + 1;
    const commands = pageLines
      .filter((line) => line.text)
      .map((line) => `BT /F1 ${line.fontSize} Tf 54 ${line.y} Td (${escapePdfText(line.text)}) Tj ET`)
      .join("\n");
    const pageFooter = `BT /F1 8 Tf 54 28 Td (Forest Healer | Educational use only, not medical advice.) Tj ET\nBT /F1 8 Tf 520 28 Td (Page ${index + 1} of ${pages.length}) Tj ET`;
    const stream = `${commands}\n${pageFooter}`;
    objects[pageId] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 ${fontId} 0 R >> >> /Contents ${contentId} 0 R >>`;
    objects[contentId] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`;
  });
  objects[fontId] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>";

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (let id = 1; id <= fontId; id += 1) {
    offsets[id] = pdf.length;
    pdf += `${id} 0 obj\n${objects[id]}\nendobj\n`;
  }
  const crossReferenceOffset = pdf.length;
  pdf += `xref\n0 ${fontId + 1}\n0000000000 65535 f \n`;
  for (let id = 1; id <= fontId; id += 1) {
    pdf += `${String(offsets[id]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${fontId + 1} /Root 1 0 R >>\nstartxref\n${crossReferenceOffset}\n%%EOF\n`;
  return pdf;
}

downloadProfileButton.addEventListener("click", () => {
  if (!activePlantProfile) return;
  const blob = new Blob([buildPlantProfilePdf(activePlantProfile)], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const safeId = pdfSafeText(activePlantProfile.id).toLowerCase().replace(/[^a-z0-9-]+/g, "-");
  link.href = url;
  link.download = `forest-healer-${safeId || "plant"}-profile.pdf`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast("Plant profile PDF downloaded.");
});

async function searchPlants() {
  const query = searchInput.value.trim();
  try {
    const results = await fetchPlants(query);
    renderPlants(results);
    loadError.hidden = true;
  } catch (error) {
    console.error(error);
    loadError.textContent = "Search is unavailable right now. Please try again.";
    loadError.hidden = false;
  }
}

plantGrid.addEventListener("click", (event) => {
  const favoriteButton = event.target.closest("[data-favorite]");
  const detailsButton = event.target.closest("[data-details]");
  if (favoriteButton) {
    const id = favoriteButton.dataset.favorite;
    if (favorites.has(id)) {
      favorites.delete(id);
      showToast("Removed from your saved plants.");
    } else {
      favorites.add(id);
      showToast("Saved to your garden.");
    }
    saveFavorites();
    renderPlants(allPlants.filter((plant) => {
      const query = searchInput.value.trim().toLowerCase();
      return !query || [plant.name, plant.scientific_name, plant.tags, plant.region, plant.uses].some((value) => value.toLowerCase().includes(query));
    }));
    const updatedButton = [...plantGrid.querySelectorAll("[data-favorite]")].find((button) => button.dataset.favorite === id);
    if (updatedButton) {
      updatedButton.classList.remove("heart-pop");
      void updatedButton.offsetWidth;
      updatedButton.classList.add("heart-pop");
    }
  } else if (detailsButton) {
    openPlantDetails(detailsButton.dataset.details);
  }
});

gardenPlants.addEventListener("click", (event) => {
  const plantButton = event.target.closest("[data-details]");
  if (plantButton) openPlantDetails(plantButton.dataset.details);
});
searchInput.addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(searchPlants, 220);
});
favoritesFilter.addEventListener("click", () => {
  showFavorites = !showFavorites;
  renderPlants(allPlants);
});
document.querySelector("#dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && dialog.open) {
    event.preventDefault();
    dialog.close();
    return;
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput.focus();
    document.querySelector("#plant-library").scrollIntoView({ behavior: "smooth" });
  }
});

const quizQuestions = [
  { question: "Which of these is a water-storing succulent?", options: ["Mint", "Aloe Vera", "Tulsi", "Neem"], answer: "Aloe Vera", detail: "Aloe Vera stores water in its thick leaves." },
  { question: "Which plant is also known as holy basil?", options: ["Turmeric", "Ashwagandha", "Tulsi", "Neem"], answer: "Tulsi", detail: "Tulsi (Ocimum tenuiflorum) is commonly called holy basil." },
  { question: "Which plant is part of the ginger family?", options: ["Mint", "Neem", "Aloe Vera", "Turmeric"], answer: "Turmeric", detail: "Turmeric is a tropical rhizome in the ginger family." },
  { question: "Which plant is widely known as methi in South Asia?", options: ["Fenugreek", "Amla", "Brahmi", "Giloy"], answer: "Fenugreek", detail: "Fenugreek leaves and seeds are used in many dishes." },
  { question: "Which plant is a legume tree with edible leaves and pods?", options: ["Neem", "Moringa", "Peppermint", "Aloe Vera"], answer: "Moringa", detail: "Moringa leaves and pods are used as food in many cuisines." }
];
let quizIndex = 0;
let quizScore = 0;
let quizAnswered = false;
const quizContent = document.querySelector("#quiz-content");

function startQuiz() {
  quizIndex = 0;
  quizScore = 0;
  quizAnswered = false;
  renderQuizQuestion();
}

function renderQuizQuestion() {
  const question = quizQuestions[quizIndex];
  quizContent.replaceChildren();
  quizContent.append(createElement("p", "eyebrow", "A moment to learn"));
  quizContent.append(createElement("p", "quiz-question", question.question));
  const options = createElement("div", "quiz-options");
  question.options.forEach((option) => {
    const button = createElement("button", "quiz-option", option);
    button.type = "button";
    button.dataset.answer = option;
    options.append(button);
  });
  quizContent.append(options);
  quizContent.append(createElement("p", "quiz-feedback", ""));
  const progressRow = createElement("div", "quiz-progress-row");
  const progressTrack = createElement("div", "quiz-progress-track");
  progressTrack.setAttribute("role", "progressbar");
  progressTrack.setAttribute("aria-label", "Quiz progress");
  progressTrack.setAttribute("aria-valuemin", "0");
  progressTrack.setAttribute("aria-valuemax", String(quizQuestions.length));
  progressTrack.setAttribute("aria-valuenow", String(quizIndex));
  const progressFill = createElement("span", "quiz-progress-fill");
  progressFill.style.setProperty("--progress", String(quizIndex / quizQuestions.length));
  progressTrack.append(progressFill);
  progressRow.append(progressTrack, createElement("span", "quiz-progress", `Question ${quizIndex + 1} of ${quizQuestions.length}`));
  quizContent.append(progressRow);
}

function renderQuizResult() {
  clearTimeout(confettiTimer);
  document.querySelector(".quiz-confetti")?.remove();
  quizContent.replaceChildren();
  quizContent.append(createElement("div", "quiz-icon", quizScore === quizQuestions.length ? "🌼" : "🌱"));
  quizContent.append(createElement("p", "eyebrow", "Your garden knowledge"));
  const heading = createElement("h2");
  heading.setAttribute("aria-label", `You got ${quizScore} out of ${quizQuestions.length}.`);
  heading.append(document.createTextNode("You got "));
  const scoreValue = createElement("span", "score-count", "0");
  scoreValue.setAttribute("aria-hidden", "true");
  heading.append(scoreValue, document.createTextNode(` out of ${quizQuestions.length}`));
  heading.append(document.createElement("br"));
  heading.append(document.createTextNode(" "));
  const emphasis = createElement("em", "", quizScore === quizQuestions.length ? "wonderful work!" : "and grew a little.");
  heading.append(emphasis);
  quizContent.append(heading);
  quizContent.append(createElement("p", "", "Every new fact is a seed. Keep exploring the garden to learn more."));
  const restart = createElement("button", "button button-light", "Have another go ↻");
  restart.type = "button";
  restart.addEventListener("click", startQuiz);
  quizContent.append(restart);
  animateScore(scoreValue, quizScore);
  if (quizScore >= 4 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    launchConfetti();
  }
}

function animateScore(element, target) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    element.textContent = String(target);
    return;
  }
  const startedAt = performance.now();
  const duration = 850;
  function update(now) {
    const progress = Math.min((now - startedAt) / duration, 1);
    element.textContent = String(Math.round(target * (1 - (1 - progress) ** 3)));
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

function launchConfetti() {
  const layer = createElement("div", "quiz-confetti");
  layer.setAttribute("aria-hidden", "true");
  const colors = ["#d9b866", "#92aa78", "#f0e5b7", "#c5d0ae", "#e7a98b"];
  for (let index = 0; index < 22; index += 1) {
    const piece = createElement("span", "confetti-piece");
    const angle = (Math.PI * 2 * index) / 22;
    const distance = 90 + (index % 4) * 22;
    piece.style.setProperty("--confetti-x", `${Math.cos(angle) * distance}px`);
    piece.style.setProperty("--confetti-y", `${Math.sin(angle) * distance - 25}px`);
    piece.style.setProperty("--confetti-rotate", `${index * 73}deg`);
    piece.style.setProperty("--confetti-delay", `${(index % 5) * 24}ms`);
    piece.style.setProperty("--confetti-color", colors[index % colors.length]);
    layer.append(piece);
  }
  document.querySelector(".quiz-card").append(layer);
  confettiTimer = setTimeout(() => layer.remove(), 1500);
}

document.querySelector("#start-quiz").addEventListener("click", startQuiz);
quizContent.addEventListener("click", (event) => {
  const answerButton = event.target.closest("[data-answer]");
  if (!answerButton || quizAnswered) return;
  quizAnswered = true;
  const question = quizQuestions[quizIndex];
  const correct = answerButton.dataset.answer === question.answer;
  if (correct) quizScore += 1;
  quizContent.querySelectorAll(".quiz-option").forEach((button) => {
    button.disabled = true;
    if (button.dataset.answer === question.answer) button.classList.add("correct");
    else if (button === answerButton && !correct) button.classList.add("incorrect");
  });
  quizContent.querySelector(".quiz-feedback").textContent = `${correct ? "Lovely, that's right!" : "Not quite this time."} ${question.detail}`;
  const progressTrack = quizContent.querySelector(".quiz-progress-track");
  progressTrack.setAttribute("aria-valuenow", String(quizIndex + 1));
  progressTrack.querySelector(".quiz-progress-fill").style.setProperty("--progress", String((quizIndex + 1) / quizQuestions.length));
  const nextButton = createElement("button", "quiz-next", quizIndex === quizQuestions.length - 1 ? "See my score →" : "Next question →");
  nextButton.type = "button";
  nextButton.addEventListener("click", () => {
    quizIndex += 1;
    quizAnswered = false;
    if (quizIndex < quizQuestions.length) renderQuizQuestion();
    else renderQuizResult();
  });
  quizContent.append(nextButton);
});

function appendChatMessage(message, isBot) {
  const bubble = createElement("div", `chat-bubble ${isBot ? "bot-bubble" : "user-bubble"}`);
  const safeMessage = isBot && !message.includes(EDUCATIONAL_NOTICE)
    ? `${message}\n\n${EDUCATIONAL_NOTICE}`
    : message;
  bubble.textContent = safeMessage;
  chatMessages.append(bubble);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function addTypingIndicator() {
  const indicator = createElement("div", "chat-typing bot-bubble");
  indicator.setAttribute("role", "status");
  indicator.append(createElement("span", "visually-hidden", "Forest Healer guide is typing"));
  const dots = createElement("span", "typing-dots");
  dots.setAttribute("aria-hidden", "true");
  dots.append(createElement("i"), createElement("i"), createElement("i"));
  indicator.append(dots);
  chatMessages.append(indicator);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return indicator;
}

async function askGuide(message) {
  const text = message.trim();
  if (!text) return;
  appendChatMessage(text, false);
  chatInput.value = "";
  const submitButton = document.querySelector("#chat-form button[type='submit']");
  submitButton.disabled = true;
  const typingIndicator = addTypingIndicator();
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: text })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "The guide could not answer right now.");
    typingIndicator.remove();
    appendChatMessage(data.reply, true);
  } catch (error) {
    console.error(error);
    typingIndicator.remove();
    appendChatMessage("The garden guide is unavailable right now. Please try again shortly.", true);
  } finally {
    typingIndicator.remove();
    submitButton.disabled = false;
    chatInput.focus();
  }
}

document.querySelector("#chat-form").addEventListener("submit", (event) => {
  event.preventDefault();
  askGuide(chatInput.value);
});
document.querySelectorAll(".guide-suggestions [data-prompt], .chat-suggestions [data-prompt]").forEach((button) => {
  button.addEventListener("click", () => askGuide(button.dataset.prompt));
});

async function updateChatMode() {
  try {
    const response = await fetch("/api/plants");
    if (!response.ok) throw new Error("Plant API is unavailable.");
    const data = await response.json();
    document.querySelector("#chat-mode").textContent = data.chat_mode === "anthropic" ? "AI garden guide" : "Local garden guide";
  } catch (error) {
    console.warn("Could not determine chat mode.", error);
    document.querySelector("#chat-mode").textContent = "Garden guide";
  }
}

const menuToggle = document.querySelector("#menu-toggle");
const mainNav = document.querySelector("#main-nav");
menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});
mainNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    mainNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
  }
});

document.addEventListener("forest-healer:theme-storage-error", () => {
  showToast("Your browser couldn't remember this theme.");
});

sceneModeToggle.addEventListener("click", () => {
  const isNight = gardenScene.classList.toggle("is-night");
  sceneModeToggle.setAttribute("aria-pressed", String(isNight));
  sceneModeToggle.setAttribute("aria-label", `Switch garden scene to ${isNight ? "day" : "night"} mode`);
  sceneModeToggle.textContent = isNight ? "☀ Day" : "☾ Night";
  document.querySelector(".scene-sun").textContent = isNight ? "☾" : "☀";
});

function updateScrollChrome() {
  const scrolled = window.scrollY > 24;
  document.querySelector(".site-header").classList.toggle("is-scrolled", scrolled);
  backToTop.classList.toggle("is-visible", window.scrollY > 420);
}
let scrollUpdatePending = false;
window.addEventListener("scroll", () => {
  if (scrollUpdatePending) return;
  scrollUpdatePending = true;
  requestAnimationFrame(() => {
    updateScrollChrome();
    scrollUpdatePending = false;
  });
}, { passive: true });
updateScrollChrome();
backToTop.addEventListener("click", () => {
  const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  window.scrollTo({ top: 0, behavior });
});

const sectionLinks = [...mainNav.querySelectorAll("a[href^='#']")];
if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    const visible = entries.filter((entry) => entry.isIntersecting)
      .sort((first, second) => first.boundingClientRect.top - second.boundingClientRect.top);
    if (!visible.length) return;
    const activeId = visible[0].target.id;
    sectionLinks.forEach((link) => {
      const active = link.getAttribute("href") === `#${activeId}`;
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }, { rootMargin: "-30% 0px -60% 0px", threshold: 0 });
  sectionLinks.forEach((link) => {
    const section = document.querySelector(link.getAttribute("href"));
    if (section) sectionObserver.observe(section);
  });
}

function animateCounters(elements) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  elements.forEach((element) => {
    const target = Number(element.dataset.count);
    if (reducedMotion) {
      element.textContent = String(target);
      return;
    }
    const startedAt = performance.now();
    function update(now) {
      const progress = Math.min((now - startedAt) / 1000, 1);
      element.textContent = String(Math.round(target * (1 - (1 - progress) ** 3)));
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  });
}

const statNumbers = [...document.querySelectorAll(".stat-number")];
if ("IntersectionObserver" in window) {
  const statsObserver = new IntersectionObserver((entries, observer) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    animateCounters(statNumbers);
    observer.disconnect();
  }, { threshold: 0.35 });
  statsObserver.observe(document.querySelector(".garden-stats"));
} else {
  animateCounters(statNumbers);
}

loadPlantLibrary();
updateChatMode();
