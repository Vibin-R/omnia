import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { isAllowed } from "@/lib/allowed";

/**
 * Call this in every page and server action that touches data. The allow list is checked
 * again here, so removing an email takes effect at once, not when the session expires.
 */
export async function requireUser() {
  const session = await auth();
  const email = session?.user?.email?.toLowerCase();
  if (!email || !isAllowed(email)) redirect("/login");
  return { email, name: session!.user!.name ?? email.split("@")[0], image: session!.user!.image ?? null };
}
