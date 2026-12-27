"use client";

import { PendingMark } from "@/components/ui/PendingMark";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { ChevronsLeft, ChevronsRight, FileText, LayoutGrid, LogOut, NotebookPen, Target, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { signOutAction } from "@/lib/actions";

const LINKS = [
  { href: "/", label: "Dashboard", icon: LayoutGrid },
  { href: "/goals", label: "Goals", icon: Target },
  { href: "/records", label: "Records", icon: NotebookPen },
  { href: "/documents", label: "Documents", icon: FileText },
  { href: "/profile", label: "Profile", icon: UserRound },
];

export function Sidebar() {
  const path = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const label = collapsed ? "sr-only" : "";
  const isActive = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  return (
    <>
    <aside className={`sticky top-0 flex h-screen shrink-0 flex-col border-r border-line bg-surface px-3 py-5 max-md:hidden ${collapsed ? "w-[68px]" : "w-52"}`}>
      <p className="px-3 text-base font-extrabold tracking-tight">{collapsed ? "OM" : "OMNIA"}</p>
      <nav className="mt-6 space-y-1">
        {LINKS.map(({ href, label: text, icon: Icon }) => {
          const active = isActive(href);
          return (
            <Link
              key={href}
              href={href}
              title={text}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-lg border-l-2 px-3 py-2.5 text-sm font-medium transition ${active ? "border-ink bg-canvas" : "border-transparent text-ink/70 hover:bg-hover has-data-pending:border-ink has-data-pending:bg-canvas has-data-pending:text-ink"}`}
            >
              <PendingMark />
              <Icon size={17} className="shrink-0" />
              <span className={label}>{text}</span>
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto space-y-1">
        <form action={signOutAction}>
          <SubmitButton title="Sign out" className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-ink/70 hover:bg-hover">
            <LogOut size={17} className="shrink-0" />
            <span className={label}>Sign out</span>
          </SubmitButton>
        </form>
        <button onClick={() => setCollapsed((c) => !c)} className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-ink/70 hover:bg-hover">
          {collapsed ? <ChevronsRight size={17} /> : <ChevronsLeft size={17} />}
          <span className={label}>Collapse sidebar</span>
        </button>
      </div>
    </aside>

    {/* Phones get the main menu as a floating bar of icons, within thumb reach. */}
    <nav aria-label="Main" className="bottom-nav md:hidden">
      {LINKS.map(({ href, label: text, icon: Icon }) => {
        const active = isActive(href);
        return (
          <Link key={href} href={href} aria-label={text} aria-current={active ? "page" : undefined} className="group rounded-full text-white/60">
            <PendingMark />
            <span className={`grid h-12 w-12 place-items-center rounded-full group-has-data-pending:bg-lime group-has-data-pending:text-[#141414] ${active ? "bg-lime text-[#141414]" : ""}`}>
              <Icon size={20} />
            </span>
          </Link>
        );
      })}
    </nav>
    </>
  );
}
