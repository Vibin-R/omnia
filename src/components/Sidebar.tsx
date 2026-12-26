"use client";

import { ChevronsLeft, ChevronsRight, FileText, LayoutGrid, LogOut, NotebookPen, Target, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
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
  const label = collapsed ? "sr-only" : "max-md:sr-only";

  return (
    <aside className={`sticky top-0 flex h-screen shrink-0 flex-col border-r border-line bg-surface px-3 py-5 ${collapsed ? "w-[68px]" : "w-[68px] md:w-52"}`}>
      <p className="px-3 text-base font-extrabold tracking-tight">{collapsed ? "OM" : <><span className="md:hidden">OM</span><span className="max-md:hidden">OMNIA</span></>}</p>
      <nav className="mt-6 space-y-1">
        {LINKS.map(({ href, label: text, icon: Icon }) => {
          const active = href === "/" ? path === "/" : path.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              title={text}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-lg border-l-2 px-3 py-2.5 text-sm font-medium transition ${active ? "border-ink bg-canvas" : "border-transparent text-ink/70 hover:bg-canvas"}`}
            >
              <Icon size={17} className="shrink-0" />
              <span className={label}>{text}</span>
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto space-y-1">
        <ThemeToggle labelClass={label} />
        <form action={signOutAction}>
          <button title="Sign out" className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-ink/70 hover:bg-canvas">
            <LogOut size={17} className="shrink-0" />
            <span className={label}>Sign out</span>
          </button>
        </form>
        <button onClick={() => setCollapsed((c) => !c)} className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-ink/70 hover:bg-canvas max-md:hidden">
          {collapsed ? <ChevronsRight size={17} /> : <ChevronsLeft size={17} />}
          <span className={label}>Collapse sidebar</span>
        </button>
      </div>
    </aside>
  );
}
