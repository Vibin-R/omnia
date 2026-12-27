import { BadgeCheck, Box, Briefcase, ChevronRight, Contact, FileText, LogOut, UserRound } from "lucide-react";
import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { HapticsSetting } from "@/components/HapticsSetting";
import { ThemeToggle } from "@/components/ThemeToggle";
import { PendingMark } from "@/components/ui/PendingMark";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { signOutAction } from "@/lib/actions";
import { requireUser } from "@/lib/session";

// Shortcuts to what is kept about you.
const ROWS = [
  { href: "/records/general", label: "Personal details", icon: UserRound },
  { href: "/records/work", label: "Work history", icon: Briefcase },
  { href: "/records/documents", label: "Documents and licences", icon: FileText },
  { href: "/records/contacts", label: "Contacts", icon: Contact },
  { href: "/records/assets", label: "Assets", icon: Box },
];

const ROW = "card flex min-h-14 w-full cursor-pointer items-center gap-4 text-sm font-medium has-data-pending:border-lime";

export default async function ProfilePage() {
  const user = await requireUser();
  return (
    <main className="space-y-3">
      <h1 className="text-xl font-bold max-md:sr-only">Profile</h1>

      <div className="flex flex-col items-center pt-4 pb-2 text-center md:hidden">
        <div className="relative">
          <Avatar name={user.name} image={user.image} className="h-24 w-24 text-3xl" />
          <BadgeCheck size={26} className="absolute right-0 bottom-0 fill-lime text-surface" aria-label="Signed in with Google" />
        </div>
        <p className="mt-3 text-xl font-semibold">{user.name}</p>
        <p className="text-xs break-all text-muted">{user.email}</p>
      </div>

      <ul className="space-y-2.5">
        {ROWS.map(({ href, label, icon: Icon }) => (
          <li key={href} className="md:hidden">
            <Link href={href} className={ROW}>
              <PendingMark />
              <Icon size={19} />
              <span className="flex-1">{label}</span>
              <ChevronRight size={17} />
            </Link>
          </li>
        ))}
        <li>
          <ThemeToggle labelClass="flex-1 text-left" className={ROW} />
        </li>
      </ul>

      <section className="card">
        <h2 className="mb-3 text-sm font-bold">Preferences</h2>
        <HapticsSetting />
      </section>

      <form action={signOutAction} className="md:hidden">
        <SubmitButton className={`${ROW} [&>span:first-child]:w-full [&>span:first-child]:justify-start [&>span:first-child]:gap-4`}>
          <LogOut size={19} />
          <span className="flex-1 text-left">Logout</span>
          <ChevronRight size={17} />
        </SubmitButton>
      </form>

      <p className="card text-sm text-muted max-md:hidden">Coming next: Your personal details, addresses and emergency contacts, stored encrypted.</p>
    </main>
  );
}
