import { auth } from "@/auth";
import { isAllowed } from "@/lib/allowed";
import { DriveError, pathFromRoot, serviceToken, uploadFile } from "@/lib/drive";
import { getDriveAccount, userToken } from "@/lib/drive-account";

const MAX_BYTES = 20 * 1024 * 1024;
const fail = (message: string, status: number) => Response.json({ message }, { status });

export async function POST(request: Request) {
  // Only this site's own pages may post here.
  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).host !== request.headers.get("host")) return fail("Not allowed", 403);

  const email = (await auth())?.user?.email?.toLowerCase();
  if (!email || !isAllowed(email)) return fail("Please sign in again", 401);
  if (Number(request.headers.get("content-length")) > MAX_BYTES + 100_000) return fail("Files can be at most 20 MB", 413);

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  const folder = String(form?.get("folder") ?? "");
  if (!(file instanceof File) || !file.size) return fail("Choose a file", 400);
  if (file.size > MAX_BYTES) return fail("Files can be at most 20 MB", 413);

  const [account, token] = await Promise.all([getDriveAccount(email), userToken(email)]);
  if (!account?.folderId || !token) return fail("Connect Google Drive again", 409);
  if (!(await pathFromRoot(await serviceToken(), folder, account.folderId))) return fail("Unknown folder", 404);

  try {
    await uploadFile(token, folder, file);
  } catch (err) {
    console.error("Drive upload failed:", err);
    const hidden = err instanceof DriveError && [403, 404].includes(err.status);
    return fail(hidden ? "Uploads only work in folders that Omnia created. Add this file in Google Drive instead." : "Upload failed", 502);
  }
  return Response.json({ ok: true }, { status: 201 });
}
