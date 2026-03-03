// theme.js
const THEME_KEY = "cad_hoteis_theme"; // "light" | "dark"

function applyTheme(theme) {
  const isDark = theme === "dark";

  document.body.classList.toggle("theme-dark", isDark);

  const btn = document.getElementById("themeToggle");
  if (btn) {
    // 🔁 texto sempre indica a AÇÃO, não o estado atual
    btn.textContent = isDark ? "☀️" : "🌙 ";
  }
}

function getSavedTheme() {
  return localStorage.getItem(THEME_KEY);
}

function getSystemTheme() {
  return window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
}

function initTheme() {
  const saved = getSavedTheme();
  const theme = saved || "light"; // começa claro se não houver escolha

  applyTheme(theme);

  const btn = document.getElementById("themeToggle");
  if (btn) {
    btn.addEventListener("click", () => {
      const currentIsDark = document.body.classList.contains("theme-dark");
      const nextTheme = currentIsDark ? "light" : "dark";

      localStorage.setItem(THEME_KEY, nextTheme);
      applyTheme(nextTheme);
    });
  }
}

document.addEventListener("DOMContentLoaded", initTheme);