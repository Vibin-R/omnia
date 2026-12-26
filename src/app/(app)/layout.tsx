import { DialogProvider } from "@/components/ui/Dialog";
import { Plus, Search } from "lucide-react";
import Link from "next/link";
import { Greeting } from "@/components/Greeting";
import { Sidebar } from "@/components/Sidebar";
import { requireUser } from "@/lib/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  return (
    <DialogProvider>
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="min-w-0 flex-1 p-3 md:p-4">
        <header className="mb-3 flex flex-wrap items-center gap-2">
          <Greeting name={user.name} />
          <form action="/records" className="relative w-full min-w-0 flex-1 sm:w-64 sm:flex-none">
            <Search size={15} className="absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
            <input name="q" placeholder="Quick search" aria-label="Search records" className="input pl-9" />
          </form>
          <Link href="/records" className="btn">
            <Plus size={15} /> Add record
          </Link>
        </header>
        {children}
      </div>
    </div>
    </DialogProvider>
  );
}
