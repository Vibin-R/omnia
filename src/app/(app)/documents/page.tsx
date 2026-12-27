import { SubmitButton } from "@/components/ui/SubmitButton";
import { ChevronRight } from "lucide-react";
import { cookies } from "next/headers";
import Link from "next/link";
import { NewFolderButton, UploadButton } from "@/components/DriveControls";
import { FileItem } from "@/components/FileItem";
import { FileView } from "@/components/FileView";
import { type DriveFile, FOLDER_TYPE, hasServiceAccount, isDriveId, listFolder, pathFromRoot, searchInside, serviceToken } from "@/lib/drive";
import { cachedListing } from "@/lib/drive-cache";
import { connectDrive, setupFolder } from "@/lib/drive-actions";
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

  const Up = ({ to, className }: { to: number; className: string }) => (
    <Link href={folderHref(to)} aria-label={`Up to ${path[to].name}`} title={path[to].name} className={`shrink-0 px-1 text-muted hover:text-ink ${className}`}>
      ..
    </Link>
  );

  return (
    <main className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto text-xl font-bold">Documents</h1>
        {!q && <NewFolderButton folder={current} />}
        <UploadButton folder={current} />
      </div>

      {error && <Notice>{error}</Notice>}

      <FileView
        initial={view}
        heading={
          <nav aria-label="Folder path" className="flex min-w-0 flex-1 items-center gap-1 overflow-hidden text-sm whitespace-nowrap">
            {q ? (
              <>
                <span className="truncate">
                  {files.length} result{files.length === 1 ? "" : "s"} for “{q}”.
                </span>
                <Link href={folder ? `/documents?folder=${folder}` : "/documents"} className="font-semibold underline">
                  Clear
                </Link>
              </>
            ) : (
              <>
                {/* The nearest folders are named, three at most (two on a phone, to stay on one line). ".." opens the one above them. */}
                {path.length > 3 && <Up to={path.length - 4} className="max-md:hidden" />}
                {path.length > 2 && <Up to={path.length - 3} className="md:hidden" />}
                {path.slice(-3).map((p, i) => {
                  const index = Math.max(0, path.length - 3) + i;
                  const last = index === path.length - 1;
                  return (
                    <span key={p.id} className={`flex items-center gap-1 ${last ? "min-w-0" : "shrink-0"} ${index === path.length - 3 ? "max-md:hidden" : ""}`}>
                      {index > 0 && <ChevronRight size={14} className="shrink-0 text-muted" />}
                      <Link href={folderHref(index)} title={p.name} className={`truncate ${last ? "min-w-0 font-semibold" : "max-w-24 text-muted hover:text-ink md:max-w-40"}`}>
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
            return (
              <FileItem
                key={f.id}
                id={f.id}
                name={f.name}
                type={f.mimeType}
                isFolder={isFolder}
                meta={[isFolder ? "Folder" : size(f.size), f.modifiedTime && formatDate(new Date(f.modifiedTime))].filter(Boolean).join(" · ")}
                size={size(f.size)}
                added={f.createdTime}
                driveLink={f.webViewLink}
                deletable={f.properties?.omnia === "1"}
                folder={current}
              />
            );
          })}
        </ul>
      </FileView>
    </main>
  );
}
