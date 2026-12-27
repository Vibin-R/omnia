"use client";

import { useEffect, useRef, useState } from "react";
import { Spinner } from "@/components/ui/Spinner";

const MAX_PAGES = 20;

/**
 * Draws a PDF's pages at the full width of its box. Phone browsers have no PDF viewer to put in a
 * frame, so the pages are drawn here, the same way on every device.
 */
export function PdfPages({ src, name, onError }: { src: string; name: string; onError: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [more, setMore] = useState(0);
  const failed = useRef(onError);

  useEffect(() => {
    const host = box.current!;
    let cancelled = false;
    let stop: (() => void) | undefined;

    (async () => {
      // Loaded only when a PDF is opened: the library is large.
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
      pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString();
      if (cancelled) return;
      const task = pdfjs.getDocument({ url: src });
      stop = () => void task.destroy();
      const pdf = await task.promise;
      setMore(Math.max(0, pdf.numPages - MAX_PAGES));
      for (let n = 1; n <= Math.min(pdf.numPages, MAX_PAGES) && !cancelled; n++) {
        const page = await pdf.getPage(n);
        // Sharp on dense screens, without the memory cost of going past 2x.
        const scale = (host.clientWidth * Math.min(window.devicePixelRatio, 2)) / page.getViewport({ scale: 1 }).width;
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        canvas.className = "block h-auto w-full rounded-lg bg-white shadow-sm";
        canvas.setAttribute("aria-label", `Page ${n} of ${name}`);
        await page.render({ canvas, viewport }).promise;
        if (cancelled) return;
        host.append(canvas);
        setLoading(false);
      }
    })().catch(() => !cancelled && failed.current());

    return () => {
      cancelled = true;
      stop?.();
      host.replaceChildren();
    };
  }, [src, name]);

  return (
    <>
      <div ref={box} className="w-full space-y-2" />
      {loading && (
        <div className="grid h-56 place-items-center">
          <Spinner size={22} />
        </div>
      )}
      {more > 0 && <p className="pt-2 text-center text-xs text-muted">{more} more pages. Use Open to see them all.</p>}
    </>
  );
}
