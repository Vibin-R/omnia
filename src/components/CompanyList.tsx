import { PendingMark } from "@/components/ui/PendingMark";
import { ArrowRight, Briefcase } from "lucide-react";
import Link from "next/link";
import { type CompanyView, period } from "@/lib/work";

export function CompanyList({ companies }: { companies: CompanyView[] }) {
  return (
    <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {companies.map((c) => (
        <li key={c.id}>
          <Link href={`/records/work/${c.id}`} className="card group flex h-full flex-col hover:-translate-y-0.5 hover:border-lime hover:shadow-md has-data-pending:border-lime has-data-pending:bg-lime/5">
            <PendingMark />
            <div className="flex items-start justify-between">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-lime/15 text-lime-deep">
                <Briefcase size={19} />
              </span>
              <ArrowRight size={16} className="text-muted group-hover:translate-x-1 group-hover:text-ink" />
            </div>
            <h2 className="mt-3 text-base font-bold break-words">{c.name}</h2>
            <p className="text-xs text-muted">{[c.roles[0]?.title, c.location].filter(Boolean).join(" · ")}</p>
            <p className="mt-3 text-xs text-muted">{period(c)}</p>
            <p className="mt-1 text-xs font-semibold">
              {c.roles.length > 1 && `${c.roles.length} roles · `}
              {c.items.length} {c.items.length === 1 ? "entry" : "entries"}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
