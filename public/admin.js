const loginPanel = document.querySelector("#login-panel");
const loginForm = document.querySelector("#login-form");
const loginMessage = document.querySelector("#login-message");
const adminDashboard = document.querySelector("#admin-dashboard");
const dashboardMessage = document.querySelector("#dashboard-message");
const plantForm = document.querySelector("#plant-form");
const recordList = document.querySelector("#record-list");
const editorTitle = document.querySelector("#editor-title");
const savePlantButton = document.querySelector("#save-plant-button");
const cancelEditButton = document.querySelector("#cancel-edit-button");
let editingPlantId = null;

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function setMessage(element, message, kind = "") {
  element.textContent = message;
  if (kind) element.dataset.kind = kind;
  else delete element.dataset.kind;
}

async function readResponse(response) {
  let data;
  try {
    data = await response.json();
  } catch (error) {
    throw new Error("The server returned an unreadable response.");
  }
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status}).`);
  return data;
}

function showLogin(message = "", kind = "") {
  loginPanel.hidden = false;
  adminDashboard.hidden = true;
  setMessage(loginMessage, message, kind);
}

function showDashboard() {
  loginPanel.hidden = true;
  adminDashboard.hidden = false;
  setMessage(loginMessage, "");
}

async function checkSession() {
  try {
    const response = await fetch("/api/admin/session");
    const data = await readResponse(response);
    if (!data.enabled) {
      showLogin("Admin access is disabled. Set ADMIN_PASSWORD in .env and restart the server.", "error");
      loginForm.querySelector("button[type='submit']").disabled = true;
      return;
    }
    if (data.authenticated) {
      showDashboard();
      await loadPlants();
    } else {
      showLogin();
    }
  } catch (error) {
    showLogin(`Could not check the admin session: ${error.message}`, "error");
  }
}

async function loadPlants() {
  setMessage(dashboardMessage, "Loading plant records…");
  try {
    const response = await fetch("/api/admin/plants");
    const data = await readResponse(response);
    renderRecords(data.plants);
    document.querySelector("#plant-count").textContent = `${data.plants.length} plant records`;
    setMessage(dashboardMessage, "");
  } catch (error) {
    if (error.message === "Admin login is required.") {
      showLogin("Your admin session has expired. Please sign in again.", "error");
      return;
    }
    setMessage(dashboardMessage, error.message, "error");
  }
}

function renderRecords(plants) {
  recordList.replaceChildren();
  if (plants.length === 0) {
    recordList.append(createElement("p", "empty-records", "No plants yet. Add the first record using the form."));
    return;
  }

  plants.forEach((plant) => {
    const record = createElement("article", "plant-record");
    const summary = createElement("div", "record-summary");
    summary.append(createElement("h4", "", `${plant.emoji} ${plant.name}`));
    summary.append(createElement("p", "", plant.scientific_name));
    summary.append(createElement("p", "record-source", `Source: ${plant.source}`));

    const actions = createElement("div", "record-actions");
    const editButton = createElement("button", "", "Edit");
    editButton.type = "button";
    editButton.setAttribute("aria-label", `Edit ${plant.name}`);
    editButton.addEventListener("click", () => beginEdit(plant));
    const deleteButton = createElement("button", "delete-button", "Delete");
    deleteButton.type = "button";
    deleteButton.setAttribute("aria-label", `Delete ${plant.name}`);
    deleteButton.addEventListener("click", () => deletePlant(plant));
    actions.append(editButton, deleteButton);
    record.append(summary, actions);
    recordList.append(record);
  });
}

function beginEdit(plant) {
  editingPlantId = plant.id;
  for (const [field, value] of Object.entries(plant)) {
    const input = plantForm.elements.namedItem(field);
    if (input) input.value = value;
  }
  editorTitle.textContent = `Edit ${plant.name}`;
  savePlantButton.textContent = "Save changes";
  cancelEditButton.hidden = false;
  setMessage(dashboardMessage, `Editing ${plant.name}.`);
  document.querySelector("#plant-name").focus();
}

function resetPlantForm() {
  editingPlantId = null;
  plantForm.reset();
  document.querySelector("#plant-emoji").value = "🌱";
  editorTitle.textContent = "Add a plant";
  savePlantButton.textContent = "Add plant";
  cancelEditButton.hidden = true;
}

async function deletePlant(plant) {
  if (!window.confirm(`Delete ${plant.name} from the plant library?`)) return;
  try {
    const response = await fetch(`/api/admin/plants/${encodeURIComponent(plant.id)}`, { method: "DELETE" });
    await readResponse(response);
    if (editingPlantId === plant.id) resetPlantForm();
    await loadPlants();
    setMessage(dashboardMessage, `${plant.name} was deleted.`, "success");
  } catch (error) {
    setMessage(dashboardMessage, error.message, "error");
  }
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const submitButton = loginForm.querySelector("button[type='submit']");
  submitButton.disabled = true;
  setMessage(loginMessage, "Signing in…");
  try {
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: loginForm.elements.password.value })
    });
    await readResponse(response);
    loginForm.reset();
    showDashboard();
    await loadPlants();
  } catch (error) {
    setMessage(loginMessage, error.message, "error");
  } finally {
    submitButton.disabled = false;
  }
});

plantForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  savePlantButton.disabled = true;
  setMessage(dashboardMessage, editingPlantId ? "Saving changes…" : "Adding plant…");
  const wasEditing = Boolean(editingPlantId);
  const plant = Object.fromEntries(new FormData(plantForm).entries());
  const url = editingPlantId
    ? `/api/admin/plants/${encodeURIComponent(editingPlantId)}`
    : "/api/admin/plants";
  try {
    const response = await fetch(url, {
      method: editingPlantId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(plant)
    });
    const data = await readResponse(response);
    resetPlantForm();
    await loadPlants();
    setMessage(dashboardMessage, `${data.plant.name} was ${wasEditing ? "updated" : "added"}.`, "success");
  } catch (error) {
    setMessage(dashboardMessage, error.message, "error");
  } finally {
    savePlantButton.disabled = false;
  }
});

cancelEditButton.addEventListener("click", () => {
  resetPlantForm();
  setMessage(dashboardMessage, "Edit cancelled.");
});

document.querySelector("#logout-button").addEventListener("click", async () => {
  try {
    const response = await fetch("/api/admin/logout", { method: "POST" });
    await readResponse(response);
    resetPlantForm();
    showLogin("You have signed out.", "success");
  } catch (error) {
    setMessage(dashboardMessage, error.message, "error");
  }
});

checkSession();
