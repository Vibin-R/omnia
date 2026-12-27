"use client";

import { Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { ConfirmButton } from "@/components/ConfirmButton";
import { Spinner } from "@/components/ui/Spinner";
import { removeFile } from "@/lib/drive-actions";

export function UploadButton({ folder }: { folder: string }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [, startRefresh] = useTransition();

  async function upload(files: FileList) {
    setError("");
    for (const file of Array.from(files)) {
      setBusy(file.name);
      const body = new FormData();
      body.set("folder", folder);
      body.set("file", file);
      const res = await fetch("/api/drive/upload", { method: "POST", body }).catch(() => null);
      if (!res?.ok) {
        setError((await res?.json().catch(() => null))?.message ?? (res?.status === 413 ? "That file is too large to upload here. Add it in Google Drive instead." : "Upload failed"));
        break;
      }
    }
    setBusy("");
    if (input.current) input.current.value = "";
    startRefresh(() => router.refresh());
  }

  return (
    <>
      <input ref={input} type="file" multiple hidden aria-label="Choose files to upload" onChange={(e) => e.target.files?.length && upload(e.target.files)} />
      <button type="button" className="btn" disabled={Boolean(busy)} onClick={() => input.current?.click()}>
        {busy ? <Spinner size={15} /> : <Upload size={15} />} {busy ? "Uploading…" : "Upload"}
      </button>
      {error && (
        <p role="alert" className="w-full rounded-lg bg-tangerine/15 px-3 py-2 text-sm">
          {error}
        </p>
      )}
    </>
  );
}

export function DeleteButton({ id, folder, name }: { id: string; folder: string; name: string }) {
  return (
    <form action={removeFile}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="folder" value={folder} />
      <ConfirmButton label={`Delete ${name}`} title={`Move "${name}" to the Drive bin?`} message="You can restore it from the bin in Google Drive." confirmLabel="Move to bin" />
    </form>
  );
}
