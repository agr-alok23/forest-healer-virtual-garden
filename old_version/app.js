const plants = [
  {
    id: "neem",
    name: "Neem",
    latin: "Azadirachta indica",
    category: "The resilient one",
    use: "A tree with a thousand stories",
    image: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=900&q=80",
    description: "Neem is a fast-growing evergreen tree native to the Indian subcontinent. Its leaves, seeds, and bark have been part of traditional practices for generations.",
    facts: ["Neem is sometimes called the 'village pharmacy' in South Asia.", "The tree is well adapted to warm, dry climates.", "Neem has a long history in traditional oral care and everyday household practices."]
  },
  {
    id: "tulsi",
    name: "Tulsi",
    latin: "Ocimum tenuiflorum",
    category: "The sacred herb",
    use: "Beloved in gardens and rituals",
    image: "https://images.unsplash.com/photo-1618164436241-4473940d1f5c?auto=format&fit=crop&w=900&q=80",
    description: "Tulsi, also known as holy basil, is a fragrant herb cherished in many Indian homes and traditions. It is often grown close to the home and welcomed into daily rituals.",
    facts: ["Tulsi belongs to the mint family, Lamiaceae.", "Its aromatic leaves are traditionally used to prepare herbal infusions.", "The plant is culturally significant in many Hindu households."]
  },
  {
    id: "aloe",
    name: "Aloe Vera",
    latin: "Aloe barbadensis miller",
    category: "The desert succulent",
    use: "A water-wise windowsill favourite",
    image: "https://images.unsplash.com/photo-1509423350716-97f9360b4e09?auto=format&fit=crop&w=900&q=80",
    description: "Aloe Vera is a succulent known for its thick, water-storing leaves. It grows well in sunny, dry conditions and is a familiar plant in homes around the world.",
    facts: ["Aloe Vera stores water in its fleshy leaves, helping it thrive in dry climates.", "It is a member of the Asphodelaceae family.", "The clear inner leaf gel is widely used in cosmetics and personal-care products."]
  },
  {
    id: "turmeric",
    name: "Turmeric",
    latin: "Curcuma longa",
    category: "The golden root",
    use: "A vibrant staple of the spice shelf",
    image: "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=900&q=80",
    description: "Turmeric is a tropical plant in the ginger family. Its underground rhizome is a vivid golden-orange spice used in cooking and traditional practices across South Asia.",
    facts: ["The bright yellow colour comes largely from natural compounds called curcuminoids.", "Turmeric is closely related to ginger and cardamom.", "The plant's rhizomes are harvested, dried, and commonly ground into a spice."]
  },
  {
    id: "mint",
    name: "Mint",
    latin: "Mentha spicata",
    category: "The refreshing one",
    use: "An easy-to-grow kitchen classic",
    image: "https://images.unsplash.com/photo-1628556270448-4d4e4148e1b1?auto=format&fit=crop&w=900&q=80",
    description: "Mint is a family of fragrant herbs with bright green leaves. Spearmint is a popular variety grown in gardens and used in drinks and cuisines around the world.",
    facts: ["Mint plants spread readily through underground stems called rhizomes.", "Spearmint's fresh aroma comes from naturally occurring essential oils.", "Growing mint in a container can help keep its vigorous growth in check."]
  },
  {
    id: "ashwagandha",
    name: "Ashwagandha",
    latin: "Withania somnifera",
    category: "The ancient companion",
    use: "A plant with deep traditional roots",
    image: "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=900&q=80",
    description: "Ashwagandha is a small evergreen shrub with a long history in Ayurveda. Its name and story have travelled through generations of traditional Indian knowledge.",
    facts: ["Ashwagandha is also known by its botanical name, Withania somnifera.", "It belongs to the nightshade family, Solanaceae.", "Its use in Ayurveda is documented in classical traditional texts."]
  }
];

const plantGrid = document.querySelector("#plant-grid");
const searchInput = document.querySelector("#plant-search");
const resultCount = document.querySelector("#results-count");
const emptyState = document.querySelector("#empty-state");
const favoritesFilter = document.querySelector("#favorites-filter");
const favoriteCount = document.querySelector("#favorite-count");
const dialog = document.querySelector("#plant-dialog");
const toast = document.querySelector("#toast");
const favoritesKey = "forest-healer-favorites";
let favorites = loadFavorites();
let showFavorites = false;
let toastTimer;

function loadFavorites() {
  try {
    const stored = JSON.parse(localStorage.getItem(favoritesKey) || "[]");
    return new Set(Array.isArray(stored) ? stored.filter((id) => plants.some((plant) => plant.id === id)) : []);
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

function renderPlants() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = plants.filter((plant) => {
    const matchesQuery = [plant.name, plant.latin, plant.category, plant.use].some((value) => value.toLowerCase().includes(query));
    return matchesQuery && (!showFavorites || favorites.has(plant.id));
  });

  plantGrid.innerHTML = filtered.map((plant, index) => `
    <article class="plant-card" style="animation-delay:${index * 55}ms">
      <div class="plant-card-image">
        <img src="${plant.image}" alt="${plant.name} plant" loading="lazy" />
        <span class="plant-tag">${plant.category}</span>
        <button class="favorite-button${favorites.has(plant.id) ? " is-favorite" : ""}" type="button" data-favorite="${plant.id}" aria-label="${favorites.has(plant.id) ? "Remove " + plant.name + " from" : "Add " + plant.name + " to"} saved plants" aria-pressed="${favorites.has(plant.id)}">${favorites.has(plant.id) ? "♥" : "♡"}</button>
      </div>
      <div class="plant-card-body">
        <h3>${plant.name}</h3>
        <p class="plant-latin">${plant.latin}</p>
        <div class="plant-card-footer"><span>${plant.use}</span><button class="details-link" type="button" data-details="${plant.id}">Explore <span aria-hidden="true">↗</span></button></div>
      </div>
    </article>
  `).join("");

  resultCount.textContent = `${filtered.length} ${filtered.length === 1 ? "plant" : "plants"}`;
  emptyState.hidden = filtered.length !== 0;
  favoriteCount.textContent = String(favorites.size);
  favoritesFilter.setAttribute("aria-pressed", String(showFavorites));
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2300);
}

function openPlantDetails(id) {
  const plant = plants.find((item) => item.id === id);
  if (!plant) return;
  document.querySelector("#dialog-image").style.backgroundImage = `url("${plant.image}")`;
  document.querySelector("#dialog-category").textContent = plant.category;
  document.querySelector("#dialog-title").textContent = plant.name;
  document.querySelector("#dialog-latin").textContent = plant.latin;
  document.querySelector("#dialog-description").textContent = plant.description;
  document.querySelector("#dialog-facts").replaceChildren(...plant.facts.map((fact) => {
    const item = document.createElement("li");
    item.textContent = fact;
    return item;
  }));
  dialog.showModal();
}

plantGrid.addEventListener("click", (event) => {
  const favoriteButton = event.target.closest("[data-favorite]");
  const detailButton = event.target.closest("[data-details]");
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
    renderPlants();
  } else if (detailButton) {
    openPlantDetails(detailButton.dataset.details);
  }
});

searchInput.addEventListener("input", renderPlants);
favoritesFilter.addEventListener("click", () => {
  showFavorites = !showFavorites;
  renderPlants();
});
document.querySelector("#dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput.focus();
    document.querySelector("#garden").scrollIntoView({ behavior: "smooth" });
  }
});

const quizQuestions = [
  { question: "Which of these is a water-storing succulent?", options: ["Mint", "Aloe Vera", "Tulsi", "Neem"], answer: "Aloe Vera", detail: "Aloe Vera stores water in its thick leaves." },
  { question: "Which plant is also known as holy basil?", options: ["Turmeric", "Ashwagandha", "Tulsi", "Neem"], answer: "Tulsi", detail: "Tulsi (Ocimum tenuiflorum) is commonly called holy basil." },
  { question: "Which plant is part of the ginger family?", options: ["Mint", "Neem", "Aloe Vera", "Turmeric"], answer: "Turmeric", detail: "Turmeric is a tropical rhizome in the ginger family." }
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
  quizContent.innerHTML = `
    <p class="eyebrow">A moment to learn</p>
    <p class="quiz-question">${question.question}</p>
    <div class="quiz-options">${question.options.map((option) => `<button class="quiz-option" type="button" data-answer="${option}">${option}</button>`).join("")}</div>
    <p class="quiz-feedback" id="quiz-feedback" aria-live="polite"></p>
    <span class="quiz-progress">Question ${quizIndex + 1} of ${quizQuestions.length}</span>
  `;
}

document.querySelector("#start-quiz").addEventListener("click", startQuiz);
quizContent.addEventListener("click", (event) => {
  const answerButton = event.target.closest("[data-answer]");
  if (answerButton && !quizAnswered) {
    quizAnswered = true;
    const question = quizQuestions[quizIndex];
    const correct = answerButton.dataset.answer === question.answer;
    if (correct) quizScore += 1;
    quizContent.querySelectorAll(".quiz-option").forEach((button) => {
      button.disabled = true;
      if (button.dataset.answer === question.answer) button.classList.add("correct");
      else if (button === answerButton && !correct) button.classList.add("incorrect");
    });
    quizContent.querySelector("#quiz-feedback").textContent = `${correct ? "Lovely, that's right!" : "Not quite this time."} ${question.detail}`;
    const nextButton = document.createElement("button");
    nextButton.className = "quiz-next";
    nextButton.type = "button";
    nextButton.textContent = quizIndex === quizQuestions.length - 1 ? "See my score →" : "Next question →";
    nextButton.addEventListener("click", () => {
      quizIndex += 1;
      quizAnswered = false;
      if (quizIndex < quizQuestions.length) renderQuizQuestion();
      else renderQuizResult();
    });
    quizContent.append(nextButton);
  }
});

function renderQuizResult() {
  quizContent.innerHTML = `
    <div class="quiz-icon" aria-hidden="true">${quizScore === quizQuestions.length ? "🌼" : "🌱"}</div>
    <p class="eyebrow">Your garden knowledge</p>
    <h2>You got ${quizScore} out of ${quizQuestions.length}<br /><em> ${quizScore === quizQuestions.length ? "wonderful work!" : "and grew a little."}</em></h2>
    <p>Every new fact is a seed. Keep exploring the garden to learn more.</p>
    <button class="button button-light" id="restart-quiz" type="button">Have another go <span aria-hidden="true">↻</span></button>
  `;
  quizContent.querySelector("#restart-quiz").addEventListener("click", startQuiz);
}

const chatPanel = document.querySelector("#chat-panel");
const chatLauncher = document.querySelector("#chat-launcher");
const chatMessages = document.querySelector("#chat-messages");

function toggleChat(open) {
  chatPanel.hidden = !open;
  chatLauncher.setAttribute("aria-expanded", String(open));
  if (open) document.querySelector("#chat-input").focus();
}

chatLauncher.addEventListener("click", () => toggleChat(chatPanel.hidden));
document.querySelector("#chat-close").addEventListener("click", () => toggleChat(false));
document.querySelectorAll(".chat-suggestions button").forEach((button) => {
  button.addEventListener("click", () => sendChatMessage(button.dataset.prompt));
});

function sendChatMessage(message) {
  const text = message.trim();
  if (!text) return;
  appendChatBubble(text, "user-bubble");
  document.querySelector("#chat-input").value = "";
  window.setTimeout(() => appendChatBubble(getChatReply(text), "bot-bubble"), 300);
}

function appendChatBubble(text, className) {
  const bubble = document.createElement("div");
  bubble.className = `chat-bubble ${className}`;
  bubble.textContent = text;
  chatMessages.append(bubble);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function getChatReply(message) {
  const query = message.toLowerCase();
  if (/help|hello|hi\b|hey/.test(query)) return "Hello! I can share fun, educational facts about Neem, Tulsi, Aloe Vera, Turmeric, Mint, and Ashwagandha. Which one are you curious about?";
  const mentionedPlant = plants.find((plant) => query.includes(plant.name.toLowerCase()) || query.includes(plant.latin.toLowerCase()));
  if (mentionedPlant) return `${mentionedPlant.description} For more facts, open its card in the garden.`;
  if (/skin|sooth|gel/.test(query)) return "Aloe Vera is the plant most often associated with soothing skin in everyday personal-care traditions. Please ask a healthcare professional for advice about your skin.";
  if (/tea|drink|infusion/.test(query)) return "Tulsi and mint are both used in traditional herbal infusions. This is just a cultural note—not advice about what you should drink.";
  if (/quiz|game/.test(query)) return "Try the Little Garden Quiz below the sustainability section. There are three quick questions!";
  if (/sustain|planet|environment|garden|grow/.test(query)) return "Plants support rich ecosystems, and learning about them can inspire us to value biodiversity. Explore the Growing Thoughtfully section for more.";
  if (/medicine|cure|treat|dose|safe|symptom|illness|pain/.test(query)) return "I can share cultural and botanical background, but I can't recommend treatments or doses. Please talk with a qualified healthcare professional about health concerns.";
  return "I'm your learning companion for the six plants in our garden. Try asking about Neem, Tulsi, Aloe Vera, Turmeric, Mint, or Ashwagandha!";
}

document.querySelector("#chat-form").addEventListener("submit", (event) => {
  event.preventDefault();
  sendChatMessage(document.querySelector("#chat-input").value);
});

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

renderPlants();
