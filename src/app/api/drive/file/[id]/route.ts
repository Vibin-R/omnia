import { auth } from "@/auth";
import { isAllowed } from "@/lib/allowed";
import { FOLDER_TYPE, downloadFile, pathFromRoot, serviceToken } from "@/lib/drive";
import { getDriveAccount } from "@/lib/drive-account";

// Only these open in the browser. Anything else (HTML, SVG...) is downloaded, never rendered.
const PREVIEWABLE = ["application/pdf", "image/png", "image/jpeg", "image/gif", "image/webp", "text/plain"];

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const email = (await auth())?.user?.email?.toLowerCase();
  if (!email || !isAllowed(email)) return new Response("Please sign in", { status: 401 });

  const account = await getDriveAccount(email);
  const token = await serviceToken();
  const file = account?.folderId ? (await pathFromRoot(token, (await params).id, account.folderId))?.at(-1) : undefined;
  if (!file || file.mimeType === FOLDER_TYPE) return new Response("Not found", { status: 404 });

  const upstream = await downloadFile(token, file);
  const exported = file.mimeType.startsWith("application/vnd.google-apps.");
  const type = exported ? "application/pdf" : file.mimeType;
  const name = exported ? `${file.name}.pdf` : file.name;
  const download = new URL(request.url).searchParams.has("download") || !PREVIEWABLE.includes(type);

  return new Response(upstream.body, {
    headers: {
      "Content-Type": type,
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename*=UTF-8''${encodeURIComponent(name)}`,
      "Cache-Control": "private, no-store",
    },
  });
}
