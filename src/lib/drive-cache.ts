/**
 * Folder listings, kept in this server's memory for a few seconds.
 * The key includes the account's `listingVersion`, which every upload, new folder and delete
 * bumps in the database, so no server instance can show a list from before a change made in Omnia.
 * Changes made directly in Google Drive appear once the entry expires.
 */
const TTL = 30_000;
const store = new Map<string, { expires: number; value: Promise<unknown> }>();

export function cachedListing<T>(key: string, load: () => Promise<T>): Promise<T> {
  const now = Date.now();
  const hit = store.get(key);
  if (hit && hit.expires > now) return hit.value as Promise<T>;

  for (const [k, entry] of store) if (entry.expires <= now || store.size > 100) store.delete(k);
  const value = load();
  store.set(key, { expires: now + TTL, value });
  value.catch(() => store.delete(key)); // never keep a failure
  return value;
}
