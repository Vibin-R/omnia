/**
 * Google Drive, two identities:
 *  - service account: reads the one folder shared with it (and everything inside).
 *  - the signed-in user (drive.file scope): creates the folder, uploads and trashes files.
 */
import { createSign } from "node:crypto";
import { readFile } from "node:fs/promises";

const API = "https://www.googleapis.com/drive/v3";
const UPLOAD = "https://www.googleapis.com/upload/drive/v3/files";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
export const FOLDER_TYPE = "application/vnd.google-apps.folder";
const FIELDS = "id,name,mimeType,size,createdTime,modifiedTime,parents,webViewLink,properties,trashed";

export type DriveFile = {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  createdTime?: string;
  modifiedTime?: string;
  parents?: string[];
  webViewLink?: string;
  properties?: Record<string, string>;
  trashed?: boolean;
};

export class DriveError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function call(token: string, url: string, init: RequestInit = {}) {
  const res = await fetch(url, { ...init, cache: "no-store", headers: { Authorization: `Bearer ${token}`, ...init.headers } });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new DriveError(body?.error?.message ?? `Drive request failed (${res.status})`, res.status);
  }
  return res;
}

async function requestToken(params: Record<string, string>) {
  const res = await fetch(TOKEN_URL, { method: "POST", cache: "no-store", body: new URLSearchParams(params) });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.access_token) throw new DriveError(body?.error ?? "Could not get a Google token", res.status);
  return { token: body.access_token as string, expires: Date.now() + (Number(body.expires_in ?? 3600) - 60) * 1000 };
}

// --- service account ---------------------------------------------------------

export const hasServiceAccount = () => Boolean(process.env.GOOGLE_SERVICE_ACCOUNT_KEY || process.env.GOOGLE_SERVICE_ACCOUNT_FILE);

/** From GOOGLE_SERVICE_ACCOUNT_KEY (base64 of the JSON, for hosts without files) or else the file. */
async function serviceKey() {
  const { GOOGLE_SERVICE_ACCOUNT_KEY: encoded, GOOGLE_SERVICE_ACCOUNT_FILE: file } = process.env;
  if (!encoded && !file) throw new DriveError("The Google service account key is not set", 500);
  const json = encoded ? Buffer.from(encoded, "base64").toString("utf8") : await readFile(/* turbopackIgnore: true */ file!, "utf8");
  try {
    return JSON.parse(json) as { client_email: string; private_key: string };
  } catch {
    // Never include the parser's message: it can quote part of the key.
    throw new DriveError("The Google service account key is not valid", 500);
  }
}

export const serviceEmail = async () => (await serviceKey()).client_email;

let cached: { token: string; expires: number } | undefined;

export async function serviceToken() {
  if (cached && cached.expires > Date.now()) return cached.token;
  const { client_email, private_key } = await serviceKey();
  const now = Math.floor(Date.now() / 1000);
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const unsigned = `${encode({ alg: "RS256", typ: "JWT" })}.${encode({
    iss: client_email,
    scope: "https://www.googleapis.com/auth/drive.readonly",
    aud: TOKEN_URL,
    iat: now,
    exp: now + 3600,
  })}`;
  const signature = createSign("RSA-SHA256").update(unsigned).sign(private_key, "base64url");
  cached = await requestToken({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${unsigned}.${signature}` });
  return cached.token;
}

export const userAccessToken = (refreshToken: string) =>
  requestToken({
    grant_type: "refresh_token",
    refresh_token: refreshToken,
    client_id: process.env.AUTH_GOOGLE_ID ?? "",
    client_secret: process.env.AUTH_GOOGLE_SECRET ?? "",
  });

// --- files -------------------------------------------------------------------

export const isDriveId = (id: string) => /^[\w-]{5,200}$/.test(id);
const quote = (value: string) => value.replace(/\\/g, "\\\\").replace(/'/g, "\\'");

export async function getFile(token: string, id: string): Promise<DriveFile> {
  return (await call(token, `${API}/files/${encodeURIComponent(id)}?fields=${FIELDS}`)).json();
}

async function search(token: string, q: string, pageSize: number): Promise<DriveFile[]> {
  const params = new URLSearchParams({ q, pageSize: String(pageSize), orderBy: "folder,name", fields: `files(${FIELDS})` });
  return (await (await call(token, `${API}/files?${params}`)).json()).files ?? [];
}

export const listFolder = (token: string, id: string) => search(token, `'${quote(id)}' in parents and trashed = false`, 200);

/**
 * The chain of folders from the Omnia root down to `id`, or null when `id` is not inside it.
 * Every id from the browser goes through this, so nothing outside the root can be read.
 */
export async function pathFromRoot(token: string, id: string, rootId: string, get: (id: string) => Promise<DriveFile> = (i) => getFile(token, i)): Promise<DriveFile[] | null> {
  if (!isDriveId(id)) return null;
  const chain: DriveFile[] = [];
  let next: string | undefined = id;
  for (let depth = 0; next && depth < 12; depth++) {
    let file: DriveFile;
    try {
      file = await get(next);
    } catch (err) {
      if (err instanceof DriveError && err.status === 404) return null;
      throw err;
    }
    if (file.trashed) return null;
    chain.unshift(file);
    if (file.id === rootId) return chain;
    next = file.parents?.[0];
  }
  return null;
}

export async function searchInside(token: string, text: string, rootId: string) {
  const matches = await search(token, `name contains '${quote(text.slice(0, 80))}' and trashed = false`, 30);
  // The search already returned each match, and matches often share parents: fetch nothing twice.
  const seen = new Map(matches.map((f) => [f.id, Promise.resolve(f)]));
  const get = (id: string) => seen.get(id) ?? seen.set(id, getFile(token, id)).get(id)!;
  const inside = await Promise.all(matches.map(async (f) => ((await pathFromRoot(token, f.id, rootId, get)) ? f : null)));
  return inside.filter((f): f is DriveFile => Boolean(f) && f!.id !== rootId);
}

/** Google Docs, Sheets and Slides have no bytes of their own, so they are exported as PDF. */
export function downloadFile(token: string, file: DriveFile) {
  const base = `${API}/files/${encodeURIComponent(file.id)}`;
  return call(token, file.mimeType.startsWith("application/vnd.google-apps.") ? `${base}/export?mimeType=application/pdf` : `${base}?alt=media`);
}

// --- writes (user token) -----------------------------------------------------

export async function createFolder(token: string, name: string, parentId?: string): Promise<DriveFile> {
  const res = await call(token, `${API}/files?fields=${FIELDS}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, mimeType: FOLDER_TYPE, parents: parentId ? [parentId] : undefined }),
  });
  return res.json();
}

/** Reuses the folder this app made earlier (drive.file only ever sees the app's own files). */
export async function ensureRootFolder(token: string, shareWith: string) {
  const [existing] = await search(token, `name = 'Omnia' and mimeType = '${FOLDER_TYPE}' and 'root' in parents and trashed = false`, 1);
  const folder = existing ?? (await createFolder(token, "Omnia"));
  await call(token, `${API}/files/${folder.id}/permissions?sendNotificationEmail=false`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "user", role: "reader", emailAddress: shareWith }),
  });
  return folder.id;
}

export async function uploadFile(token: string, parentId: string, file: File) {
  const type = file.type || "application/octet-stream";
  const start = await call(token, `${UPLOAD}?uploadType=resumable`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Upload-Content-Type": type },
    body: JSON.stringify({ name: file.name.slice(0, 200), parents: [parentId], properties: { omnia: "1" } }),
  });
  const location = start.headers.get("location");
  if (!location) throw new DriveError("Drive did not accept the upload", 502);
  await call(token, location, { method: "PUT", headers: { "Content-Type": type }, body: await file.arrayBuffer() });
}

export async function updateName(token: string, id: string, name: string) {
  await call(token, `${API}/files/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });
}

export async function trashFile(token: string, id: string) {
  await call(token, `${API}/files/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ trashed: true }),
  });
}
