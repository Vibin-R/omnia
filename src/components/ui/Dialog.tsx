"use client";

import { CircleAlert, Info, Trash2 } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { haptic } from "@/lib/haptics";

export type DialogOptions = {
  title: string;
  message?: React.ReactNode;
  /** "danger" for anything destructive. */
  tone?: "info" | "warning" | "danger";
  confirmLabel?: string;
  cancelLabel?: string;
};

type Request = DialogOptions & { notice: boolean; resolve: (ok: boolean) => void };

type Dialogs = {
  /** Resolves true when the user confirms, false on cancel or Escape. */
  confirm: (options: DialogOptions) => Promise<boolean>;
  /** A message with a single button. */
  alert: (options: DialogOptions) => Promise<boolean>;
};

const DialogContext = createContext<Dialogs | null>(null);

export function useDialog() {
  const dialogs = useContext(DialogContext);
  if (!dialogs) throw new Error("useDialog needs <DialogProvider>");
  return dialogs;
}

const TONES = {
  info: { icon: Info, badge: "bg-lime/15 text-lime-deep", button: "btn" },
  warning: { icon: CircleAlert, badge: "bg-tangerine/15 text-tangerine", button: "btn" },
  danger: { icon: Trash2, badge: "bg-red-500/10 text-red-600", button: "btn bg-red-600 text-white hover:bg-red-700" },
};

export function DialogProvider({ children }: { children: React.ReactNode }) {
  const [request, setRequest] = useState<Request | null>(null);
  const ref = useRef<HTMLDialogElement>(null);

  const open = useCallback((options: DialogOptions, notice: boolean) => new Promise<boolean>((resolve) => setRequest({ ...options, notice, resolve })), []);
  const [dialogs] = useState<Dialogs>(() => ({ confirm: (o) => open(o, false), alert: (o) => open(o, true) }));

  // showModal() gives focus trapping, Escape and an inert page behind.
  useEffect(() => {
    if (request && !ref.current?.open) {
      ref.current?.showModal();
      if (request.tone === "danger") haptic("warning");
    }
  }, [request]);

  const answer = (ok: boolean) => {
    ref.current?.close();
    request?.resolve(ok);
    setRequest(null);
  };

  const tone = TONES[request?.tone ?? "info"];
  const Icon = tone.icon;

  return (
    <DialogContext.Provider value={dialogs}>
      {children}
      {request && (
        <dialog
          ref={ref}
          aria-labelledby="dialog-title"
          className="dialog"
          onCancel={(e) => {
            e.preventDefault();
            answer(false);
          }}
          onClick={(e) => e.target === ref.current && answer(false)}
        >
          <div className="p-5">
            <div className="flex gap-3">
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${tone.badge}`}>
                <Icon size={18} />
              </span>
              <div className="min-w-0">
                <h2 id="dialog-title" className="text-base font-bold break-words">
                  {request.title}
                </h2>
                {request.message && <div className="mt-1 text-sm break-words text-muted">{request.message}</div>}
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              {!request.notice && (
                <button type="button" autoFocus className="btn-light px-3.5 py-2 text-sm" onClick={() => answer(false)}>
                  {request.cancelLabel ?? "Cancel"}
                </button>
              )}
              <button type="button" autoFocus={request.notice} className={tone.button} onClick={() => answer(true)}>
                {request.confirmLabel ?? "OK"}
              </button>
            </div>
          </div>
        </dialog>
      )}
    </DialogContext.Provider>
  );
}
