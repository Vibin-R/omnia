"use client";

import { Moon, Sun } from "lucide-react";

/** Icon and label are swapped by CSS, so the server render never disagrees with the saved theme. */
const SIDEBAR = "flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-ink/70 hover:bg-canvas";

export function ThemeToggle({ labelClass, className = SIDEBAR }: { labelClass: string; className?: string }) {
  function toggle() {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem("theme", next);
    window.dispatchEvent(new Event("themechange"));
  }
  return (
    <button type="button" onClick={toggle} title="Switch theme" className={className}>
      <Moon size={17} className="shrink-0 dark:hidden" />
      <Sun size={17} className="hidden shrink-0 dark:block" />
      <span className={labelClass}>
        <span className="dark:hidden">Dark mode</span>
        <span className="hidden dark:inline">Light mode</span>
      </span>
    </button>
  );
}
