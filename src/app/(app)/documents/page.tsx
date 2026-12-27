import { SubmitButton } from "@/components/ui/SubmitButton";
import { ChevronRight, Download, ExternalLink, File, FileText, Folder, FolderPlus, Image as ImageIcon } from "lucide-react";
import { cookies } from "next/headers";
import Link from "next/link";
import { PendingMark } from "@/components/ui/PendingMark";
import { DeleteButton, UploadButton } from "@/components/DriveControls";
import { FileView } from "@/components/FileView";
import { type DriveFile, FOLDER_TYPE, hasServiceAccount, isDriveId, listFolder, pathFromRoot, searchInside, serviceToken } from "@/lib/drive";
import { cachedListing } from "@/lib/drive-cache";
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
            <SubmitButton className="btn">{label}</SubmitButton>
          </form>
        )}
      </div>
    </main>
  );
}

/** Folders open inside the app; files open in a new tab. */
function Open({ href, isFolder, children }: { href: string; isFolder: boolean; children: React.ReactNode }) {
  return isFolder ? (
    <Link href={href} className="flex min-w-0 flex-1 items-center gap-3 has-data-pending:animate-pulse group-data-[view=grid]/files:flex-col group-data-[view=grid]/files:items-stretch group-data-[view=grid]/files:gap-2">
      <PendingMark />
      {children}
    </Link>
  ) : (
    <a href={href} target="_blank" rel="noreferrer" className="flex min-w-0 flex-1 items-center gap-3 group-data-[view=grid]/files:flex-col group-data-[view=grid]/files:items-stretch group-data-[view=grid]/files:gap-2">
      {children}
    </a>
  );
}

function FileIcon({ type }: { type: string }) {
  const Icon = type === FOLDER_TYPE ? Folder : type.startsWith("image/") ? ImageIcon : type.includes("pdf") || type.includes("document") ? FileText : File;
  return (
    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg group-data-[view=grid]/files:h-20 group-data-[view=grid]/files:w-full group-data-[view=grid]/files:[&>svg]:size-7 ${type === FOLDER_TYPE ? "bg-lime/15 text-lime-deep" : "bg-canvas"}`}>
      <Icon size={17} />
    </span>
  );
}

export default async function DocumentsPage({ searchParams }: { searchParams: Promise<Params> }) {
  const user = await requireUser();
  const { folder, q = "", error } = await searchParams;
  const view = (await cookies()).get("docsView")?.value === "list" ? "list" : "grid";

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
    const rootId = account.folderId;
    const target = folder || rootId;
    const key = [user.email, rootId, account.listingVersion ?? 0, target, q].join("|");
    ({ path, files, problem } = await cachedListing(key, async () => {
      const token = await serviceToken();
      // The path check and the listing run together; the list is dropped if the check fails.
      const [found, listed] = await Promise.all([
        pathFromRoot(token, target, rootId),
        q ? searchInside(token, q, rootId) : isDriveId(target) ? listFolder(token, target).catch(() => []) : [],
      ]);
      if (!found) return { path: [], files: [], problem: folder ? "That folder is not inside your Omnia folder." : "The Omnia folder could not be opened." };
      return { path: found, files: listed, problem: "" };
    }));
  } catch (err) {
    console.error("Drive listing failed:", err);
    problem = err instanceof Error ? err.message : "Could not reach Google Drive.";
  }

  if (problem) {
    return <Step title="Could not open your documents" text={problem} action={setupFolder} label="Set up the folder again" />;
  }

  const current = path.at(-1)!.id;
  const folderHref = (i: number) => (i === 0 ? "/documents" : `/documents?folder=${path[i].id}`);

  return (
    <main className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto text-xl font-bold">Documents</h1>
        <form action={newFolder} className="flex gap-1.5">
          <input type="hidden" name="folder" value={current} />
          <input name="name" required maxLength={100} placeholder="New folder" aria-label="New folder name" className="input w-36" />
          <SubmitButton className="btn-light" aria-label="Create folder">
            <FolderPlus size={15} />
          </SubmitButton>
        </form>
        <UploadButton folder={current} />
      </div>

      {error && <Notice>{error}</Notice>}

      <FileView
        initial={view}
        heading={
          <nav aria-label="Folder path" className="flex flex-wrap items-center gap-1 text-sm">
            {q ? (
              <>
                <span>
                  {files.length} result{files.length === 1 ? "" : "s"} for “{q}”.
                </span>
                <Link href={folder ? `/documents?folder=${folder}` : "/documents"} className="font-semibold underline">
                  Clear
                </Link>
              </>
            ) : (
              <>
                {/* Only the three nearest folders are named; ".." opens the one above them. */}
                {path.length > 3 && (
                  <Link href={folderHref(path.length - 4)} aria-label={`Up to ${path.at(-4)!.name}`} title={path.at(-4)!.name} className="px-1 text-muted hover:text-ink">
                    ..
                  </Link>
                )}
                {path.slice(-3).map((p, i) => {
                  const index = Math.max(0, path.length - 3) + i;
                  return (
                    <span key={p.id} className="flex min-w-0 items-center gap-1">
                      {index > 0 && <ChevronRight size={14} className="shrink-0 text-muted" />}
                      <Link href={folderHref(index)} title={p.name} className={`max-w-40 truncate ${index === path.length - 1 ? "font-semibold" : "text-muted hover:text-ink"}`}>
                        {p.name}
                      </Link>
                    </span>
                  );
                })}
              </>
            )}
          </nav>
        }
      >
        <ul className="card divide-y divide-line p-0 group-data-[view=grid]/files:grid group-data-[view=grid]/files:grid-cols-2 group-data-[view=grid]/files:gap-3 group-data-[view=grid]/files:divide-y-0 group-data-[view=grid]/files:border-0 group-data-[view=grid]/files:bg-transparent md:group-data-[view=grid]/files:grid-cols-3 xl:group-data-[view=grid]/files:grid-cols-5">
          {files.length === 0 && <li className="p-4 text-sm text-muted group-data-[view=grid]/files:col-span-full group-data-[view=grid]/files:rounded-2xl group-data-[view=grid]/files:border group-data-[view=grid]/files:border-line group-data-[view=grid]/files:bg-surface">{q ? "No files match." : "This folder is empty. Upload a file, or add one in Google Drive."}</li>}
          {files.map((f) => {
            const isFolder = f.mimeType === FOLDER_TYPE;
            const href = isFolder ? `/documents?folder=${f.id}` : `/api/drive/file/${f.id}`;
            return (
              <li key={f.id} className="flex items-center gap-3 px-4 py-2.5 hover:bg-hover group-data-[view=grid]/files:min-w-0 group-data-[view=grid]/files:flex-col group-data-[view=grid]/files:items-stretch group-data-[view=grid]/files:rounded-2xl group-data-[view=grid]/files:border group-data-[view=grid]/files:border-line group-data-[view=grid]/files:bg-surface group-data-[view=grid]/files:p-3 group-data-[view=grid]/files:hover:border-lime group-data-[view=grid]/files:hover:bg-hover">
                <Open href={href} isFolder={isFolder}>
                  <FileIcon type={f.mimeType} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{f.name}</span>
                    <span className="block text-[11px] text-muted">
                      {[isFolder ? "Folder" : size(f.size), f.modifiedTime && formatDate(new Date(f.modifiedTime))].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                </Open>
                <div className="flex shrink-0 items-center gap-3 group-data-[view=grid]/files:justify-end group-data-[view=grid]/files:gap-1.5 empty:hidden">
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
                </div>
              </li>
            );
          })}
        </ul>
      </FileView>
    </main>
  );
}
