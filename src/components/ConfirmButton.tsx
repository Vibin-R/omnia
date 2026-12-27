"use client";

import { Trash2 } from "lucide-react";
import { useFormStatus } from "react-dom";
import { Spinner } from "@/components/ui/Spinner";
import { useDialog } from "@/components/ui/Dialog";

/** A delete button that asks first, then submits the form it sits in. */
export function ConfirmButton({ label, title, message, confirmLabel = "Delete" }: { label: string; title: string; message?: string; confirmLabel?: string }) {
  const { confirm } = useDialog();
  const { pending } = useFormStatus();

  return (
    <button
      aria-label={label}
      title={label}
      className="btn-light text-muted hover:text-red-600"
      disabled={pending}
      aria-busy={pending}
      onClick={async (e) => {
        e.preventDefault();
        const { form } = e.currentTarget;
        if (await confirm({ title, message, confirmLabel, tone: "danger" })) form?.requestSubmit();
      }}
    >
      {pending ? <Spinner size={14} /> : <Trash2 size={14} />}
    </button>
  );
}
