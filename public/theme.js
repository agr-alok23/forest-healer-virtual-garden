const THEME_STORAGE_KEY = "forest-healer-theme-v1";
const themeToggle = document.querySelector("#theme-toggle");
const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
let savedTheme = null;
let hasSavedTheme = false;

try {
  savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  hasSavedTheme = savedTheme === "light" || savedTheme === "dark";
} catch (error) {
  console.warn("Could not read the saved color theme.", error);
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  if (!themeToggle) return;

  const dark = theme === "dark";
  themeToggle.setAttribute("aria-pressed", String(dark));
  themeToggle.setAttribute("aria-label", `Switch to ${dark ? "light" : "dark"} mode`);
  themeToggle.title = `Switch to ${dark ? "light" : "dark"} mode`;
  themeToggle.querySelector("span").textContent = dark ? "☀" : "☾";
}

applyTheme(hasSavedTheme ? savedTheme : systemTheme.matches ? "dark" : "light");

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    hasSavedTheme = true;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch (error) {
      console.warn("Could not save the color theme.", error);
      document.dispatchEvent(new Event("forest-healer:theme-storage-error"));
    }
  });
}

const followSystemTheme = (event) => {
  if (!hasSavedTheme) applyTheme(event.matches ? "dark" : "light");
};
if (typeof systemTheme.addEventListener === "function") systemTheme.addEventListener("change", followSystemTheme);
else if (typeof systemTheme.addListener === "function") systemTheme.addListener(followSystemTheme);
