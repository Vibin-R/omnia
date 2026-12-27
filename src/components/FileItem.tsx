"use client";

import { Download, EllipsisVertical, ExternalLink, File, FileText, Folder, Image as ImageIcon, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { FilePreview } from "@/components/FilePreview";
import { useDialog } from "@/components/ui/Dialog";
import { PendingMark } from "@/components/ui/PendingMark";
import { Spinner } from "@/components/ui/Spinner";
import { usePopover } from "@/components/ui/usePopover";
import { removeFile, renameFile } from "@/lib/drive-actions";
import { setRenaming, useRenaming } from "@/lib/renaming";

type Props = {
  id: string;
  name: string;
  type: string;
  isFolder: boolean;
  /** Size or "Folder", and the date: formatted on the server. */
  meta: string;
  size: string;
  added?: string;
  driveLink?: string;
  /** Only things Omnia uploaded can be deleted from here. */
  deletable: boolean;
  folder: string;
};

const MENU_ITEM = "flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm font-medium hover:bg-hover";

function FileIcon({ type, isFolder }: { type: string; isFolder: boolean }) {
  const Icon = isFolder ? Folder : type.startsWith("image/") ? ImageIcon : type.includes("pdf") || type.includes("document") ? FileText : File;
  return (
    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg group-data-[view=grid]/files:h-20 group-data-[view=grid]/files:w-full group-data-[view=grid]/files:[&>svg]:size-7 ${isFolder ? "bg-lime/15 text-lime-deep" : "bg-canvas"}`}>
      <Icon size={17} />
    </span>
  );
}

/** One row or card in Documents. */
export function FileItem({ id, name, type, isFolder, meta, size, added, driveLink, deletable, folder }: Props) {
  const [previewing, setPreviewing] = useState(false);
  const editing = useRenaming() === id;
  const [saving, startSaving] = useTransition();
  const [newName, setNewName] = useState("");
  const { alert } = useDialog();
  const shown = saving && newName ? newName : name;
  const href = isFolder ? `/documents?folder=${id}` : `/api/drive/file/${id}`;

  function save(value: string) {
    setRenaming("");
    const next = value.trim();
    if (!next || next === name) return;
    setNewName(next);
    startSaving(async () => {
      const result = await renameFile(id, next);
      if (result.error) await alert({ title: "Could not rename", message: result.error, tone: "warning" });
    });
  }

  const icon = <FileIcon type={type} isFolder={isFolder} />;
  const details = <span className="block truncate text-[11px] text-muted">{meta}</span>;
  const body = (
    <>
      {icon}
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5 text-sm font-semibold group-data-[view=grid]/files:pr-7">
          <span data-name className="truncate">
            {shown}
          </span>
          {saving && <Spinner size={12} />}
        </span>
        {details}
      </span>
    </>
  );
  const open = "flex min-w-0 flex-1 items-center gap-3 group-data-[view=grid]/files:flex-col group-data-[view=grid]/files:items-stretch group-data-[view=grid]/files:gap-2";

  return (
    <li className="relative flex items-center gap-3 px-4 py-2.5 hover:bg-hover group-data-[view=grid]/files:min-w-0 group-data-[view=grid]/files:flex-col group-data-[view=grid]/files:items-stretch group-data-[view=grid]/files:rounded-2xl group-data-[view=grid]/files:border group-data-[view=grid]/files:border-line group-data-[view=grid]/files:bg-surface group-data-[view=grid]/files:p-3 group-data-[view=grid]/files:hover:border-lime/40 group-data-[view=grid]/files:hover:bg-hover">
      {editing ? (
        // Not a link while editing, so tapping into the name does not open the item.
        <div className={open}>
          {icon}
          <span className="min-w-0 flex-1">
            <span className="block group-data-[view=grid]/files:pr-7">
              <NameInput name={name} isFolder={isFolder} onDone={save} />
            </span>
            {details}
          </span>
        </div>
      ) : isFolder ? (
        <Link href={href} className={`${open} has-data-pending:animate-pulse`}>
          <PendingMark />
          {body}
        </Link>
      ) : (
        <button type="button" aria-haspopup="dialog" onClick={() => setPreviewing(true)} className={`${open} cursor-pointer text-left`}>
          {body}
        </button>
      )}
      <Menu id={id} name={name} isFolder={isFolder} href={href} driveLink={driveLink} deletable={deletable} folder={folder} />
      {previewing && <FilePreview file={{ id, name: shown, type, size, added }} onClose={() => setPreviewing(false)} />}
    </li>
  );
}

/** Enter or tapping away saves; Escape puts the old name back. */
function NameInput({ name, isFolder, onDone }: { name: string; isFolder: boolean; onDone: (value: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const finished = useRef(false);

  useEffect(() => {
    const input = ref.current!;
    input.focus();
    // Keep a file's extension out of the selection, so typing does not remove it.
    const dot = isFolder ? -1 : input.value.lastIndexOf(".");
    input.setSelectionRange(0, dot > 0 ? dot : input.value.length);
    input.scrollIntoView({ block: "nearest" });
  }, [isFolder]);

  const finish = (value: string) => {
    if (finished.current) return;
    finished.current = true;
    onDone(value);
  };

  return (
    <input
      ref={ref}
      defaultValue={name}
      maxLength={100}
      enterKeyHint="done"
      aria-label={`New name for ${name}`}
      className="input px-1.5 py-0.5 font-semibold"
      onBlur={(e) => finish(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter") finish(e.currentTarget.value);
        if (e.key === "Escape") finish(name);
      }}
    />
  );
}

function Menu({ id, name, isFolder, href, driveLink, deletable, folder }: Pick<Props, "id" | "name" | "isFolder" | "driveLink" | "deletable" | "folder"> & { href: string }) {
  const { open, setOpen, close, root, trigger, panel } = usePopover();
  const [deleting, startDeleting] = useTransition();
  const { confirm } = useDialog();

  async function remove() {
    close(false);
    if (!(await confirm({ title: `Move "${name}" to the Drive bin?`, message: "You can restore it from the bin in Google Drive.", confirmLabel: "Move to bin", tone: "danger" }))) return;
    const form = new FormData();
    form.set("id", id);
    form.set("folder", folder);
    startDeleting(() => removeFile(form));
  }

  return (
    <div ref={root} onKeyDown={(e) => open && e.key === "Escape" && close()} className="relative shrink-0 group-data-[view=grid]/files:absolute group-data-[view=grid]/files:top-25 group-data-[view=grid]/files:right-2">
      <button ref={trigger} type="button" aria-label={`Options for ${name}`} aria-haspopup="menu" aria-expanded={open} disabled={deleting} onClick={() => setOpen((o) => !o)} className="btn-light relative h-8 w-8 p-0 group-data-[view=grid]/files:h-5 group-data-[view=grid]/files:w-5 group-data-[view=grid]/files:min-h-0 group-data-[view=grid]/files:min-w-0 group-data-[view=grid]/files:border-0 group-data-[view=grid]/files:bg-transparent group-data-[view=grid]/files:before:absolute group-data-[view=grid]/files:before:-inset-2 group-data-[view=grid]/files:before:content-['']">
        {deleting ? <Spinner size={14} /> : <EllipsisVertical size={15} />}
      </button>
      {open && (
        <div ref={panel} role="menu" className="popover z-50 w-44">
          <button
            type="button"
            role="menuitem"
            className={MENU_ITEM}
            onClick={() => {
              close(false); // focus belongs to the name field now
              setRenaming(id);
            }}
          >
            <Pencil size={14} /> Rename
          </button>
          {!isFolder && (
            <a role="menuitem" href={`${href}?download`} className={MENU_ITEM} onClick={() => close(false)}>
              <Download size={14} /> Download
            </a>
          )}
          {driveLink && (
            <a role="menuitem" href={driveLink} target="_blank" rel="noreferrer" className={MENU_ITEM} onClick={() => close(false)}>
              <ExternalLink size={14} /> Open in Drive
            </a>
          )}
          {deletable && (
            <button type="button" role="menuitem" className={`${MENU_ITEM} text-red-600`} onClick={remove}>
              <Trash2 size={14} /> Delete
            </button>
          )}
        </div>
      )}
    </div>
  );
}
