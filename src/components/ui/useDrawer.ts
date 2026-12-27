"use client";

import { useEffect, useRef, useState } from "react";

// Heights of the phone sheet, as shares of the screen.
const HALF = 0.6;
const FULL = 0.94;
const FLICK = 0.5; // pixels per millisecond

const isPhone = () => matchMedia("(max-width: 767px)").matches;

/**
 * Opens a <dialog> as a drawer. On phones it behaves like a native bottom sheet: drag it up to
 * fill the screen, down to shrink it, further down to close.
 */
export function useDrawer(onClose: () => void) {
  const dialog = useRef<HTMLDialogElement>(null);
  const header = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [closing, setClosing] = useState(false);
  const [snap, setSnap] = useState(HALF);
  const [dragged, setDragged] = useState<number | null>(null); // height in pixels while a finger is down
  const current = useRef(snap);
  current.current = snap;

  // Let the drawer slide away before it is removed.
  const close = () => {
    setClosing(true);
    setTimeout(onClose, 180);
  };
  const closeRef = useRef(close);
  closeRef.current = close;

  useEffect(() => {
    const sheet = dialog.current!;
    if (!sheet.open) sheet.showModal();
    // Not on the first button, which would open with a focus ring around it.
    sheet.focus();
    let start: { y: number; x: number; height: number; onHeader: boolean } | null = null;
    let dragging = false;
    let height = 0;
    let last = { y: 0, t: 0 };
    let speed = 0;

    const down = (e: TouchEvent) => {
      if (!isPhone() || e.touches.length !== 1) return;
      const { clientX: x, clientY: y } = e.touches[0];
      start = { x, y, height: sheet.offsetHeight, onHeader: header.current!.contains(e.target as Node) };
      dragging = false;
      speed = 0;
      last = { y, t: e.timeStamp };
    };

    const move = (e: TouchEvent) => {
      if (!start || e.touches.length !== 1) return;
      const { clientX: x, clientY: y } = e.touches[0];
      const dy = y - start.y;
      if (!dragging) {
        if (Math.abs(dy) < 6 || Math.abs(x - start.x) > Math.abs(dy)) return;
        // The header always drags the sheet. The content drags it until the sheet is full, and
        // again when pulled down from its very top; otherwise the content scrolls.
        const full = current.current === FULL;
        if (!start.onHeader && full && !(dy > 0 && body.current!.scrollTop <= 0)) {
          start = null;
          return;
        }
        dragging = true;
      }
      e.preventDefault();
      speed = (y - last.y) / Math.max(1, e.timeStamp - last.t);
      last = { y, t: e.timeStamp };
      height = Math.min(window.innerHeight * FULL, Math.max(0, start.height - dy));
      setDragged(height);
    };

    const up = (e: TouchEvent) => {
      if (start && dragging) {
        const share = height / window.innerHeight;
        const flick = e.timeStamp - last.t < 100 ? speed : 0;
        if (flick > FLICK) {
          if (current.current === FULL && share > HALF) setSnap(HALF);
          else closeRef.current();
        } else if (flick < -FLICK) setSnap(FULL);
        else if (share < HALF * 0.7) closeRef.current();
        else setSnap(share > (HALF + FULL) / 2 ? FULL : HALF);
      }
      start = null;
      dragging = false;
      setDragged(null);
    };

    sheet.addEventListener("touchstart", down, { passive: true });
    sheet.addEventListener("touchmove", move, { passive: false });
    sheet.addEventListener("touchend", up);
    sheet.addEventListener("touchcancel", up);
    return () => {
      sheet.removeEventListener("touchstart", down);
      sheet.removeEventListener("touchmove", move);
      sheet.removeEventListener("touchend", up);
      sheet.removeEventListener("touchcancel", up);
    };
  }, []);

  return {
    dialog,
    header,
    body,
    closing,
    close,
    toggle: () => setSnap((s) => (s === FULL ? HALF : FULL)),
    // Only the phone layout reads --sheet. No easing while the finger is moving it.
    style: { "--sheet": dragged === null ? `${snap * 100}dvh` : `${dragged}px`, ...(dragged !== null && { transition: "none" }) } as React.CSSProperties,
  };
}
