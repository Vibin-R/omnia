import { DialogProvider } from "@/components/ui/Dialog";
import { Plus } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { QuickSearch } from "@/components/QuickSearch";
import { Haptics } from "@/components/Haptics";
import { AppHeader } from "@/components/AppHeader";
import { Sidebar } from "@/components/Sidebar";
import { requireUser } from "@/lib/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  return (
    <DialogProvider>
    <Haptics />
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="page-area min-w-0 flex-1 p-3 md:p-4">
        <AppHeader name={user.name}>
          <Suspense fallback={<div className="input min-w-0 flex-1 max-md:h-12 max-md:rounded-full md:w-64 md:flex-none">&nbsp;</div>}>
            <QuickSearch />
          </Suspense>
          <Link href="/records" aria-label="Add record" className="btn max-md:h-12 max-md:w-12 max-md:rounded-full max-md:p-0">
            <Plus size={18} /> <span className="max-md:hidden">Add record</span>
          </Link>
        </AppHeader>
        {children}
      </div>
    </div>
    </DialogProvider>
  );
}
