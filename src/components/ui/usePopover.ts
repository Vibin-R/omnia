"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

/** Open state for a floating panel: closes on outside click, Escape and tabbing away, and stays on screen. */
export function usePopover() {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) trigger.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);

  // Flip above the field or nudge sideways when there is no room.
  useLayoutEffect(() => {
    const el = panel.current;
    const anchor = trigger.current;
    if (!open || !el || !anchor) return;
    const a = anchor.getBoundingClientRect();
    // The phone menu covers the bottom of the screen.
    const floor = window.innerHeight - (window.innerWidth < 768 ? 84 : 0);
    const above = a.bottom + el.offsetHeight + 8 > floor && a.top > el.offsetHeight + 8;
    el.style.top = above ? "auto" : "calc(100% + 4px)";
    el.style.bottom = above ? "calc(100% + 4px)" : "auto";
    const overflow = a.left + el.offsetWidth - (document.documentElement.clientWidth - 8);
    el.style.left = `${overflow > 0 ? -overflow : 0}px`;
  }, [open]);

  return { open, setOpen, close, root, trigger, panel };
}

/** Restores the default when the surrounding form resets (React does that after an action). */
export function useFormReset(ref: React.RefObject<HTMLElement | null>, reset: () => void) {
  const latest = useRef(reset);
  useEffect(() => {
    latest.current = reset;
  });
  useEffect(() => {
    const form = ref.current?.closest("form");
    const handler = () => latest.current();
    form?.addEventListener("reset", handler);
    return () => form?.removeEventListener("reset", handler);
  }, [ref]);
}
