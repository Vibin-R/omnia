/**
 * Runs in <head> before the page paints, so there is no flash of the wrong theme.
 * Uses the saved choice, otherwise follows the system setting.
 */
export const themeScript = `(function () {
  var system = window.matchMedia("(prefers-color-scheme: dark)");
  function apply() {
    var saved = null;
    try { saved = localStorage.getItem("theme"); } catch (e) {}
    var theme = saved || (system.matches ? "dark" : "light");
    document.documentElement.dataset.theme = theme;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === "dark" ? "#101113" : "#f4f4f5";
  }
  apply();
  system.addEventListener("change", apply);
  window.addEventListener("themechange", apply);
  window.addEventListener("storage", apply);
  document.addEventListener("DOMContentLoaded", apply);
})();`;
