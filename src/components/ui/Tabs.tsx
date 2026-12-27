"use client";

import { useState } from "react";

export function Tabs({ tabs, query = "" }: { query?: string; tabs: { id: string; label: string; count: number; panel: React.ReactNode }[] }) {
  const [active, setActive] = useState(tabs.find((t) => t.count > 0)?.id ?? tabs[0].id);
  // A new search opens a tab that has a match, if the current one has none.
  const [seen, setSeen] = useState(query);
  if (query !== seen) {
    setSeen(query);
    const match = tabs.find((t) => t.count > 0);
    if (query && match && !tabs.find((t) => t.id === active)?.count) setActive(match.id);
  }
  return (
    <div className="space-y-3">
      <div role="tablist" className="flex flex-wrap gap-1 rounded-xl border border-line bg-surface p-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={t.id === active}
            aria-controls={`panel-${t.id}`}
            onClick={() => setActive(t.id)}
            className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold whitespace-nowrap ${t.id === active ? "bg-ink text-surface" : "text-muted hover:bg-hover hover:text-ink"}`}
          >
            {t.label}
            <span className={`rounded-md px-1.5 text-[11px] ${t.id === active ? "bg-surface/20" : "bg-canvas"}`}>{t.count}</span>
          </button>
        ))}
      </div>
      {/* Panels stay mounted, so a half-typed form survives switching tabs. */}
      {tabs.map((t) => (
        <div key={t.id} role="tabpanel" id={`panel-${t.id}`} aria-labelledby={`tab-${t.id}`} hidden={t.id !== active} className="space-y-3">
          {t.panel}
        </div>
      ))}
    </div>
  );
}
