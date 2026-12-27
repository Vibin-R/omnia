"use client";

import { ExternalLink, File, X } from "lucide-react";
import { useEffect, useState } from "react";
import { PdfPages } from "@/components/PdfPages";
import { Spinner } from "@/components/ui/Spinner";
import { useDrawer } from "@/components/ui/useDrawer";

export type PreviewFile = { id: string; name: string; type: string; size: string; added?: string };

const TYPES: Record<string, string> = {
  "application/pdf": "PDF",
  "text/plain": "Text",
  "application/vnd.google-apps.document": "Google Doc",
  "application/vnd.google-apps.spreadsheet": "Google Sheet",
  "application/vnd.google-apps.presentation": "Google Slides",
};
const IMAGES = ["image/png", "image/jpeg", "image/gif", "image/webp"];

const typeName = ({ type, name }: PreviewFile) =>
  TYPES[type] ?? (type.startsWith("image/") ? "Image" : name.includes(".") ? name.split(".").at(-1)!.toUpperCase() : "File");

/**
 * A file's preview and details. On wide screens a wide drawer from the right, preview beside the
 * details; on phones a sheet from the bottom that drags up and down. Mounted only while open.
 */
export function FilePreview({ file, onClose }: { file: PreviewFile; onClose: () => void }) {
  const { dialog, header, body, closing, close, toggle, style } = useDrawer(onClose);

  const details = [
    ["Name", file.name],
    ["Type", typeName(file)],
    ["Size", file.size || "—"],
    ["Date added", file.added ? new Date(file.added).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }) : "—"],
  ];

  return (
    <dialog
      ref={dialog}
      aria-label={`Preview of ${file.name}`}
      className="drawer outline-none"
      tabIndex={-1}
      data-closing={closing || undefined}
      style={style}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => e.target === dialog.current && close()}
    >
      <div className="flex h-full min-w-0 flex-col">
        <div ref={header} className="shrink-0 border-b border-line max-md:touch-none">
          <button type="button" aria-label="Expand or shrink" onClick={toggle} className="block w-full pt-2 pb-1 md:hidden">
            <span className="mx-auto block h-1 w-10 rounded-full bg-muted/40" />
          </button>
          <div className="flex items-center gap-2.5 px-4 pb-3 md:pt-3">
            <File size={16} className="shrink-0" />
            <h2 className="min-w-0 flex-1 truncate text-sm font-semibold">{file.name}</h2>
            <button type="button" aria-label="Close preview" onClick={close} className="btn-light h-9 w-9 shrink-0 p-0">
              <X size={16} />
            </button>
          </div>
        </div>

        {/* One scrolling column on phones; two columns, each scrolling, on wide screens. */}
        <div ref={body} className="min-h-0 flex-1 overflow-y-auto overscroll-contain md:flex md:overflow-hidden">
          <Preview file={file} />
          <dl className="divide-y divide-dashed divide-line px-4 pb-4 md:w-56 md:shrink-0 md:overflow-y-auto md:border-l md:border-line md:py-1 lg:w-64">
            {details.map(([label, value]) => (
              <div key={label} className="py-3">
                <dt className="text-sm font-semibold">{label}</dt>
                <dd className="mt-1 text-sm break-words text-muted">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </dialog>
  );
}

function Preview({ file }: { file: PreviewFile }) {
  const src = `/api/drive/file/${file.id}`;
  const [failed, setFailed] = useState(false);
  // Google's own formats arrive as PDF.
  const pdf = file.type === "application/pdf" || file.type.startsWith("application/vnd.google-apps.");

  return (
    <section className="flex min-w-0 flex-col p-4 md:min-h-0 md:flex-1">
      {/* Above the box, so it never covers what is being previewed. */}
      <div className="mb-2 flex shrink-0 items-center justify-between">
        <span className="rounded-full bg-lime/20 px-2.5 py-0.5 text-[11px] font-semibold text-lime-deep">Preview</span>
        <a href={src} target="_blank" rel="noreferrer" className="btn-light">
          <ExternalLink size={13} /> Open
        </a>
      </div>
      <div className="rounded-2xl bg-canvas p-2 md:min-h-0 md:flex-1 md:overflow-y-auto">
        {!failed && pdf ? (
          <PdfPages src={src} name={file.name} onError={() => setFailed(true)} />
        ) : !failed && IMAGES.includes(file.type) ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt={file.name} className="mx-auto block min-h-40 w-full rounded-lg object-contain md:h-full" onError={() => setFailed(true)} />
        ) : !failed && file.type === "text/plain" ? (
          <Text src={src} onError={() => setFailed(true)} />
        ) : (
          <div className="flex h-56 flex-col items-center justify-center gap-2 px-4 text-center md:h-full">
            <File size={22} />
            <p className="w-full truncate text-sm font-medium">{file.name}</p>
            <p className="text-xs text-muted">No preview here. Use Open to see it.</p>
          </div>
        )}
      </div>
    </section>
  );
}

function Text({ src, onError }: { src: string; onError: () => void }) {
  const [text, setText] = useState<string>();
  useEffect(() => {
    fetch(src)
      .then((res) => (res.ok ? res.text() : Promise.reject()))
      .then((all) => setText(all.slice(0, 100_000)), onError);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  return text === undefined ? (
    <div className="grid h-56 place-items-center">
      <Spinner size={22} />
    </div>
  ) : (
    <pre className="p-2 text-xs break-words whitespace-pre-wrap">{text}</pre>
  );
}
