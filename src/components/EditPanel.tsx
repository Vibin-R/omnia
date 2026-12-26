"use client";

import { Pencil, X } from "lucide-react";
import { useState } from "react";

/** A page header with an edit icon beside its other actions; the editor opens underneath. */
export function EditPanel({ heading, actions, label, children }: { heading: React.ReactNode; actions: React.ReactNode; label: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="flex items-center gap-3">
        {heading}
        <div className="flex gap-2">
          <button type="button" aria-label={label} title={label} aria-expanded={open} onClick={() => setOpen((o) => !o)} className={`btn-light text-muted hover:text-ink ${open ? "border-lime text-ink" : ""}`}>
            {open ? <X size={14} /> : <Pencil size={14} />}
          </button>
          {actions}
        </div>
      </div>
      {open && <section className="card">{children}</section>}
    </>
  );
}
