"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { signIn } from "@/auth";
import { createFolder, ensureRootFolder, getFile, isDriveId, pathFromRoot, serviceEmail, serviceToken, trashFile, updateName } from "@/lib/drive";
import { bumpListing, getDriveAccount, saveFolderId, userToken } from "@/lib/drive-account";
import { requireUser } from "@/lib/session";

export async function connectDrive() {
  await requireUser();
  await signIn(
    "google",
    { redirectTo: "/documents" },
    { scope: "openid email profile https://www.googleapis.com/auth/drive.file", access_type: "offline", prompt: "consent" },
  );
}

const back = (folder: string, error?: string) =>
  `/documents?folder=${encodeURIComponent(folder)}${error ? `&error=${encodeURIComponent(error)}` : ""}`;

export async function setupFolder() {
  const { email } = await requireUser();
  const token = await userToken(email);
  if (!token) redirect("/documents");
  let error = "";
  try {
    await saveFolderId(email, await ensureRootFolder(token, await serviceEmail()));
  } catch (err) {
    error = err instanceof Error ? err.message : "Could not create the folder";
  }
  await bumpListing(email);
  revalidatePath("/documents");
  redirect(error ? `/documents?error=${encodeURIComponent(error)}` : "/documents");
}

/** The user's token and root folder, only if `id` really is inside that folder. */
async function inside(id: string) {
  const { email } = await requireUser();
  const [account, token] = await Promise.all([getDriveAccount(email), userToken(email)]);
  if (!account?.folderId || !token) redirect("/documents");
  if (!(await pathFromRoot(await serviceToken(), id, account.folderId))) redirect("/documents");
  return { email, token, rootId: account.folderId };
}

/** Makes a folder called "New folder"; the page then opens its name for editing. */
export async function newFolder(parentId: string): Promise<{ id?: string; error?: string }> {
  const parent = z.string().refine(isDriveId).parse(parentId);
  const { email, token } = await inside(parent);
  let result: { id?: string; error?: string };
  try {
    result = { id: (await createFolder(token, "New folder", parent)).id };
  } catch {
    result = { error: "Folders can only be added inside folders that Omnia created." };
  }
  await bumpListing(email);
  revalidatePath("/documents");
  return result;
}

export async function renameFile(fileId: string, newName: string): Promise<{ error?: string }> {
  const id = z.string().refine(isDriveId).parse(fileId);
  const name = z.string().trim().min(1).max(100).parse(newName);
  const { email, token, rootId } = await inside(id);
  if (id === rootId) return { error: "The Omnia folder keeps its name." };
  let error: string | undefined;
  try {
    // Google only allows this for what Omnia created (the drive.file permission).
    await updateName(token, id, name);
  } catch {
    error = "Omnia can only rename what it created. Rename this one in Google Drive.";
  }
  await bumpListing(email);
  revalidatePath("/documents");
  return { error };
}

export async function removeFile(form: FormData) {
  const folder = z.string().refine(isDriveId).parse(form.get("folder"));
  const id = z.string().refine(isDriveId).parse(form.get("id"));
  const { email, token, rootId } = await inside(id);
  let error = "";
  try {
    // Only files uploaded through Omnia, never the root folder itself.
    const file = await getFile(token, id);
    if (id !== rootId && file.properties?.omnia === "1") await trashFile(token, id);
    else error = "Delete this one from Google Drive.";
  } catch {
    error = "Delete this one from Google Drive.";
  }
  await bumpListing(email);
  revalidatePath("/documents");
  redirect(back(folder, error));
}
