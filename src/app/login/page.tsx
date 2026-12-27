import { SubmitButton } from "@/components/ui/SubmitButton";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { signInWithGoogle } from "@/lib/actions";
import { isAllowed } from "@/lib/allowed";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const session = await auth();
  if (isAllowed(session?.user?.email)) redirect("/");
  const { error } = await searchParams;

  return (
    <main className="grid min-h-screen place-items-center p-6">
      <div className="card w-full max-w-sm p-8 text-center">
        <p className="text-xl font-extrabold tracking-tight">OMNIA</p>
        <p className="mt-1 text-sm text-muted">Your records and goals, in one private place.</p>
        {error && (
          <p role="alert" className="mt-4 rounded-lg bg-tangerine/15 px-3 py-2 text-sm">
            {error === "AccessDenied" ? "That Google account is not allowed to use this app." : "Sign-in failed. Please try again."}
          </p>
        )}
        <form action={signInWithGoogle} className="mt-6">
          <SubmitButton className="btn w-full py-2.5">
            <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
              <path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.3h5.9a5 5 0 0 1-2.2 3.3v2.8h3.6c2.1-2 3.3-4.8 3.3-8.2z" />
              <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.6l-3.6-2.8c-1 .7-2.2 1.1-3.7 1.1a6.5 6.5 0 0 1-6.1-4.5H2.2V17A11 11 0 0 0 12 23z" />
              <path fill="#FBBC05" d="M5.9 14.2a6.6 6.6 0 0 1 0-4.3V7H2.2a11 11 0 0 0 0 10z" />
              <path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.2 7l3.7 2.9A6.5 6.5 0 0 1 12 5.4z" />
            </svg>
            Continue with Google
          </SubmitButton>
        </form>
        <p className="mt-4 text-xs text-muted">Only approved accounts can sign in.</p>
      </div>
    </main>
  );
}
