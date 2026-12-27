"use client";

import { useFormStatus } from "react-dom";
import { Spinner } from "@/components/ui/Spinner";

/** A form's submit button: shows a spinner and ignores taps while the action runs. */
export function SubmitButton({ children, className = "btn", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { pending } = useFormStatus();
  return (
    <button {...props} type="submit" disabled={pending || props.disabled} aria-busy={pending} className={`relative ${className}`}>
      {/* Kept in place while hidden, so the button does not change size. */}
      <span className={`inline-flex items-center justify-center gap-[inherit] ${pending ? "invisible" : ""}`}>{children}</span>
      {pending && (
        <span className="absolute inset-0 grid place-items-center">
          <Spinner />
        </span>
      )}
    </button>
  );
}
