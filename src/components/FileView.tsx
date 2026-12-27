"use client";

import { LayoutGrid, List } from "lucide-react";
import { useSyncExternalStore } from "react";

export type View = "grid" | "list";

const OPTIONS = [
  { view: "grid", label: "Grid view", Icon: LayoutGrid },
  { view: "list", label: "List view", Icon: List },
] as const;

// The choice lives in a cookie so the server can draw the right view on the first load.
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
const read = (): View => (document.cookie.includes("docsView=list") ? "list" : "grid");

function choose(view: View) {
  document.cookie = `docsView=${view}; path=/; max-age=31536000; samesite=lax`;
  listeners.forEach((listener) => listener());
}

/** Children style themselves for the grid with `group-data-[view=grid]/files:`. */
export function FileView({ initial = "grid", heading, children }: { initial?: View; heading: React.ReactNode; children: React.ReactNode }) {
  const current = useSyncExternalStore(subscribe, read, () => initial);

  return (
    <div data-view={current} className="group/files space-y-3">
      <div className="flex items-center justify-between gap-3">
        {heading}
        <div role="group" aria-label="View" className="flex shrink-0 gap-1 rounded-lg border border-line bg-surface p-1">
          {OPTIONS.map(({ view, label, Icon }) => (
            <button
              key={view}
              type="button"
              aria-label={label}
              title={label}
              aria-pressed={current === view}
              onClick={() => choose(view)}
              className={`cursor-pointer rounded-md p-1.5 ${current === view ? "bg-ink text-surface" : "text-muted hover:bg-hover hover:text-ink"}`}
            >
              <Icon size={15} />
            </button>
          ))}
        </div>
      </div>
      {children}
    </div>
  );
}
