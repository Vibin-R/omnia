import { SubmitButton } from "@/components/ui/SubmitButton";
import { DialogProvider } from "@/components/ui/Dialog";
import { LogOut, Plus } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { QuickSearch } from "@/components/QuickSearch";
import { Haptics } from "@/components/Haptics";
import { Greeting } from "@/components/Greeting";
import { Sidebar } from "@/components/Sidebar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { signOutAction } from "@/lib/actions";
import { requireUser } from "@/lib/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  return (
    <DialogProvider>
    <Haptics />
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="page-area min-w-0 flex-1 p-3 md:p-4">
        <header className="mb-3 flex flex-wrap items-center gap-2 max-md:[&>p]:w-[calc(100%-6.25rem)]">
          <Greeting name={user.name} />
          {/* The sidebar holds these on larger screens. */}
          <div className="flex gap-1.5 md:hidden">
            <ThemeToggle labelClass="sr-only" className="btn-light h-10 w-10 p-0" />
            <form action={signOutAction}>
              <SubmitButton aria-label="Sign out" title="Sign out" className="btn-light h-10 w-10 p-0">
                <LogOut size={17} />
              </SubmitButton>
            </form>
          </div>
          <Suspense fallback={<div className="input min-w-0 flex-1 md:w-64 md:flex-none">&nbsp;</div>}>
            <QuickSearch />
          </Suspense>
          <Link href="/records" aria-label="Add record" className="btn max-sm:h-10 max-sm:w-10 max-sm:p-0">
            <Plus size={17} /> <span className="max-sm:hidden">Add record</span>
          </Link>
        </header>
        {children}
      </div>
    </div>
    </DialogProvider>
  );
}
