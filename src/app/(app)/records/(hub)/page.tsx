import { PendingMark } from "@/components/ui/PendingMark";
import { ArrowRight, Briefcase } from "lucide-react";
import Link from "next/link";
import { CompanyList } from "@/components/CompanyList";
import { RecordList } from "@/components/RecordList";
import { SectionIcon } from "@/components/SectionIcon";
import { getCategoryCounts, getRecords } from "@/lib/data";
import { SECTIONS } from "@/lib/sections";
import { requireUser } from "@/lib/session";
import { countCompanies, getCompanies } from "@/lib/work";

export default async function RecordsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const user = await requireUser();
  const { q = "" } = await searchParams;

  if (q) {
    const [records, companies] = await Promise.all([getRecords(user.email, { query: q }), getCompanies(user.email, q)]);
    const total = records.length + companies.length;
    return (
      <main className="space-y-3">
        <h1 className="text-xl font-bold">Search</h1>
        <p className="text-sm">
          {total} result{total === 1 ? "" : "s"} for “{q}”.{" "}
          <Link href="/records" className="font-semibold underline">
            Clear
          </Link>
        </p>
        <CompanyList companies={companies} />
        <RecordList records={records} />
      </main>
    );
  }

  const [counts, companyCount] = await Promise.all([getCategoryCounts(user.email), countCompanies(user.email)]);

  return (
    <main className="space-y-3">
      <h1 className="text-xl font-bold">Records</h1>
      <ul className="grid grid-cols-2 gap-3 xl:grid-cols-3">
        <li>
          <Link href="/records/work" className="card group flex h-full flex-col hover:-translate-y-0.5 hover:border-lime hover:shadow-md has-data-pending:border-lime has-data-pending:bg-lime/5">
            <PendingMark />
            <div className="flex items-start justify-between">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-lime/15 text-lime-deep">
                <Briefcase size={19} />
              </span>
              <ArrowRight size={16} className="text-muted group-hover:translate-x-1 group-hover:text-ink" />
            </div>
            <h2 className="mt-4 text-base font-bold">Work</h2>
            <p className="text-xs text-muted max-sm:hidden">Companies you have worked at and what you did there</p>
            <p className="mt-4 text-sm">
              <b className="text-2xl">{companyCount}</b> <span className="text-muted">compan{companyCount === 1 ? "y" : "ies"}</span>
            </p>
          </Link>
        </li>
        {SECTIONS.map((s) => {
          const count = s.categories.reduce((sum, c) => sum + (counts[c] ?? 0), 0);
          return (
            <li key={s.slug}>
              <Link href={`/records/${s.slug}`} className="card group flex h-full flex-col hover:-translate-y-0.5 hover:border-lime hover:shadow-md has-data-pending:border-lime has-data-pending:bg-lime/5">
            <PendingMark />
                <div className="flex items-start justify-between">
                  <SectionIcon slug={s.slug} />
                  <ArrowRight size={16} className="text-muted group-hover:translate-x-1 group-hover:text-ink" />
                </div>
                <h2 className="mt-4 text-base font-bold">{s.name}</h2>
                <p className="text-xs text-muted max-sm:hidden">{s.description}</p>
                <p className="mt-4 text-sm">
                  <b className="text-2xl">{count}</b> <span className="text-muted">record{count === 1 ? "" : "s"}</span>
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
