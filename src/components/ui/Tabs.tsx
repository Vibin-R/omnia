"use client";

import { useState } from "react";

export function Tabs({ tabs }: { tabs: { id: string; label: string; count: number; panel: React.ReactNode }[] }) {
  const [active, setActive] = useState(tabs.find((t) => t.count > 0)?.id ?? tabs[0].id);
  return (
    <div className="space-y-3">
      <div role="tablist" className="flex gap-1 overflow-x-auto rounded-xl border border-line bg-surface p-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={t.id === active}
            aria-controls={`panel-${t.id}`}
            onClick={() => setActive(t.id)}
            className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold whitespace-nowrap ${t.id === active ? "bg-ink text-surface" : "text-muted hover:bg-canvas hover:text-ink"}`}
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
