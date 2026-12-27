"use client";

import { useEffect } from "react";
import { haptic } from "@/lib/haptics";

// Everything that does something when tapped. New links and buttons are covered without extra code.
const TAPPABLE = 'a[href], button, summary, label:has(input[type="checkbox"]), input[type="checkbox"], [role="tab"], [role="option"], [role="combobox"], [data-day]';

const WAIT = 60; // ms a finger rests before the item sinks, so scrolling past does not flash it
const HOLD = 130; // ms a press stays visible, however quick the tap
const SLOP = 10; // px of movement that turns a tap into a scroll

const tappable = (e: Event) => {
  const el = (e.target as Element).closest?.<HTMLElement>(TAPPABLE);
  return el && !el.matches(":disabled") ? el : null;
};

/** One set of listeners for the whole app: the press animation and the vibration of every tap. */
export function Haptics() {
  useEffect(() => {
    let el: HTMLElement | null = null;
    let timer = 0;
    let since = 0;
    let x = 0;
    let y = 0;

    const sink = () => {
      el?.setAttribute("data-pressed", "");
      since = performance.now();
    };
    const release = (tapped: boolean) => {
      clearTimeout(timer);
      const item = el;
      el = null;
      if (!item) return;
      // A tap quicker than WAIT still shows the press.
      if (tapped && !item.hasAttribute("data-pressed")) {
        item.setAttribute("data-pressed", "");
        since = performance.now();
      }
      setTimeout(() => el !== item && item.removeAttribute("data-pressed"), tapped ? Math.max(0, HOLD - (performance.now() - since)) : 0);
    };

    const down = (e: PointerEvent) => {
      release(false);
      if (!e.isPrimary || e.button !== 0 || !(el = tappable(e))) return;
      x = e.clientX;
      y = e.clientY;
      if (e.pointerType === "mouse") sink();
      else timer = window.setTimeout(sink, WAIT);
    };
    const move = (e: PointerEvent) => el && Math.hypot(e.clientX - x, e.clientY - y) > SLOP && release(false);
    const up = () => release(true);
    const cancel = () => release(false); // the browser took over to scroll
    // A click only follows a real tap, never a scroll. A form's own "success" buzz replaces this one.
    const click = (e: Event) => tappable(e) && haptic("tap");
    const submit = () => haptic("success");

    const listeners = { pointerdown: down, pointermove: move, pointerup: up, pointercancel: cancel, click, submit } as unknown as Record<string, EventListener>;
    for (const [type, fn] of Object.entries(listeners)) document.addEventListener(type, fn, { capture: true, passive: true });
    return () => {
      clearTimeout(timer);
      for (const [type, fn] of Object.entries(listeners)) document.removeEventListener(type, fn, true);
    };
  }, []);
  return null;
}
