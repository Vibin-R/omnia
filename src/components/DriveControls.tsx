"use client";

import { FolderPlus, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { useDialog } from "@/components/ui/Dialog";
import { Spinner } from "@/components/ui/Spinner";
import { newFolder } from "@/lib/drive-actions";
import { setRenaming } from "@/lib/renaming";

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
      <button type="button" className="btn max-md:h-10 max-md:w-10 max-md:p-0" aria-label="Upload" title="Upload" disabled={Boolean(busy)} onClick={() => input.current?.click()}>
        {busy ? <Spinner size={15} /> : <Upload size={15} />} <span className="max-md:hidden">{busy ? "Uploading…" : "Upload"}</span>
      </button>
      {error && (
        <p role="alert" className="w-full rounded-lg bg-tangerine/15 px-3 py-2 text-sm">
          {error}
        </p>
      )}
    </>
  );
}

export function NewFolderButton({ folder }: { folder: string }) {
  const [busy, start] = useTransition();
  const { alert } = useDialog();

  const create = () =>
    start(async () => {
      const { id, error } = await newFolder(folder);
      if (id) setRenaming(id);
      else if (error) await alert({ title: "Could not add the folder", message: error, tone: "warning" });
    });

  return (
    <button type="button" className="btn-light py-2 text-sm max-md:h-10 max-md:w-10 max-md:p-0" aria-label="New folder" title="New folder" disabled={busy} aria-busy={busy} onClick={create}>
      {busy ? <Spinner size={15} /> : <FolderPlus size={15} />} <span className="max-md:hidden">New folder</span>
    </button>
  );
}
