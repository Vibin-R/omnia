import { ChevronRight, Download, ExternalLink, File, FileText, Folder, FolderPlus, Image as ImageIcon, Search } from "lucide-react";
import Link from "next/link";
import { DeleteButton, UploadButton } from "@/components/DriveControls";
import { type DriveFile, FOLDER_TYPE, hasServiceAccount, listFolder, pathFromRoot, searchInside, serviceToken } from "@/lib/drive";
import { connectDrive, newFolder, setupFolder } from "@/lib/drive-actions";
import { getDriveAccount } from "@/lib/drive-account";
import { formatDate } from "@/lib/format";
import { requireUser } from "@/lib/session";

type Params = { folder?: string; q?: string; error?: string };

const size = (bytes?: string) => {
  if (!bytes) return "";
  const n = Number(bytes);
  return n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`;
};

const Notice = ({ children }: { children: React.ReactNode }) => (
  <p role="alert" className="rounded-lg bg-tangerine/15 px-3 py-2 text-sm">
    {children}
  </p>
);

function Step({ title, text, action, label, error }: { title: string; text: string; action?: () => Promise<void>; label?: string; error?: string }) {
  return (
    <main className="space-y-3">
      <h1 className="text-xl font-bold">Documents</h1>
      {error && <Notice>{error}</Notice>}
      <div className="card max-w-xl p-6">
        <h2 className="text-base font-bold">{title}</h2>
        <p className="mt-1 text-sm text-muted">{text}</p>
        {action && (
          <form action={action} className="mt-4">
            <button className="btn">{label}</button>
          </form>
        )}
      </div>
    </main>
  );
}

function FileIcon({ type }: { type: string }) {
  const Icon = type === FOLDER_TYPE ? Folder : type.startsWith("image/") ? ImageIcon : type.includes("pdf") || type.includes("document") ? FileText : File;
  return (
    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${type === FOLDER_TYPE ? "bg-lime/15 text-lime-deep" : "bg-canvas"}`}>
      <Icon size={17} />
    </span>
  );
}

export default async function DocumentsPage({ searchParams }: { searchParams: Promise<Params> }) {
  const user = await requireUser();
  const { folder, q = "", error } = await searchParams;

  if (!hasServiceAccount()) {
    return <Step title="Drive is not set up yet" text="Create a Google service account and set GOOGLE_SERVICE_ACCOUNT_FILE (or GOOGLE_SERVICE_ACCOUNT_KEY). The steps are in the README." />;
  }
  const account = await getDriveAccount(user.email);
  if (!account?.refreshToken) {
    return (
      <Step
        title="Connect Google Drive"
        text="Omnia asks only for access to files it creates. Your documents stay in your own Drive."
        action={connectDrive}
        label="Connect Google Drive"
        error={error}
      />
    );
  }
  if (!account.folderId) {
    return <Step title="Create your document folder" text='This makes a folder called "Omnia" in your Drive and lets the app read what is inside it.' action={setupFolder} label="Create folder" error={error} />;
  }

  let files: DriveFile[] = [];
  let path: DriveFile[] = [];
  let problem = "";
  try {
    const token = await serviceToken();
    const found = await pathFromRoot(token, folder || account.folderId, account.folderId);
    if (!found) problem = folder ? "That folder is not inside your Omnia folder." : "The Omnia folder could not be opened.";
    else {
      path = found;
      files = q ? await searchInside(token, q, account.folderId) : await listFolder(token, path.at(-1)!.id);
    }
  } catch (err) {
    console.error("Drive listing failed:", err);
    problem = err instanceof Error ? err.message : "Could not reach Google Drive.";
  }

  if (problem) {
    return <Step title="Could not open your documents" text={problem} action={setupFolder} label="Set up the folder again" />;
  }

  const current = path.at(-1)!.id;

  return (
    <main className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto text-xl font-bold">Documents</h1>
        <form className="relative">
          <Search size={14} className="absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
          <input name="q" defaultValue={q} placeholder="Search files" aria-label="Search files" className="input w-44 pl-8" />
        </form>
        <form action={newFolder} className="flex gap-1.5">
          <input type="hidden" name="folder" value={current} />
          <input name="name" required maxLength={100} placeholder="New folder" aria-label="New folder name" className="input w-36" />
          <button className="btn-light" aria-label="Create folder">
            <FolderPlus size={15} />
          </button>
        </form>
        <UploadButton folder={current} />
      </div>

      {error && <Notice>{error}</Notice>}

      <nav aria-label="Folder path" className="flex flex-wrap items-center gap-1 text-sm">
        {q ? (
          <>
            <span>
              {files.length} result{files.length === 1 ? "" : "s"} for “{q}”.
            </span>
            <Link href="/documents" className="font-semibold underline">
              Clear
            </Link>
          </>
        ) : (
          path.map((p, i) => (
            <span key={p.id} className="flex items-center gap-1">
              {i > 0 && <ChevronRight size={14} className="text-muted" />}
              <Link href={i === 0 ? "/documents" : `/documents?folder=${p.id}`} className={i === path.length - 1 ? "font-semibold" : "text-muted hover:text-ink"}>
                {p.name}
              </Link>
            </span>
          ))
        )}
      </nav>

      <ul className="card divide-y divide-line p-0">
        {files.length === 0 && <li className="p-4 text-sm text-muted">{q ? "No files match." : "This folder is empty. Upload a file, or add one in Google Drive."}</li>}
        {files.map((f) => {
          const isFolder = f.mimeType === FOLDER_TYPE;
          const href = isFolder ? `/documents?folder=${f.id}` : `/api/drive/file/${f.id}`;
          return (
            <li key={f.id} className="flex items-center gap-3 px-4 py-2.5 hover:bg-canvas/60">
              <FileIcon type={f.mimeType} />
              <a href={href} target={isFolder ? undefined : "_blank"} rel="noreferrer" className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{f.name}</span>
                <span className="block text-[11px] text-muted">
                  {[isFolder ? "Folder" : size(f.size), f.modifiedTime && formatDate(new Date(f.modifiedTime))].filter(Boolean).join(" · ")}
                </span>
              </a>
              {!isFolder && (
                <a href={`${href}?download`} aria-label={`Download ${f.name}`} title="Download" className="btn-light">
                  <Download size={14} />
                </a>
              )}
              {f.webViewLink && (
                <a href={f.webViewLink} target="_blank" rel="noreferrer" aria-label={`Open ${f.name} in Drive`} title="Open in Drive" className="btn-light">
                  <ExternalLink size={14} />
                </a>
              )}
              {f.properties?.omnia === "1" && <DeleteButton id={f.id} folder={current} name={f.name} />}
            </li>
          );
        })}
      </ul>
    </main>
  );
}
