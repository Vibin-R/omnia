import { decrypt, encrypt } from "@/lib/crypto";
import { connectDb } from "@/lib/db";
import { DriveError, userAccessToken } from "@/lib/drive";
import { DriveAccount } from "@/models";

const tokens = new Map<string, { token: string; expires: number }>();

export async function saveRefreshToken(owner: string, refreshToken: string) {
  await connectDb();
  await DriveAccount.updateOne({ owner }, { $set: { refreshToken: encrypt(refreshToken) } }, { upsert: true });
  tokens.delete(owner);
}

export async function getDriveAccount(owner: string) {
  await connectDb();
  return DriveAccount.findOne({ owner }).lean();
}

/** Call after any change to the Drive folder, so cached listings are no longer used. */
export const bumpListing = (owner: string) => DriveAccount.updateOne({ owner }, { $inc: { listingVersion: 1 } });

export const saveFolderId = (owner: string, folderId: string) => DriveAccount.updateOne({ owner }, { $set: { folderId } });

/** A short-lived token for the user's own Drive, or null when they need to connect again. */
export async function userToken(owner: string): Promise<string | null> {
  const known = tokens.get(owner);
  if (known && known.expires > Date.now()) return known.token;

  const account = await getDriveAccount(owner);
  if (!account?.refreshToken) return null;
  try {
    const fresh = await userAccessToken(decrypt(account.refreshToken));
    tokens.set(owner, fresh);
    return fresh.token;
  } catch (err) {
    // Revoked or expired: forget it so the page offers to connect again.
    if (err instanceof DriveError && err.message === "invalid_grant") {
      await DriveAccount.updateOne({ owner }, { $unset: { refreshToken: 1 } });
      return null;
    }
    throw err;
  }
}
