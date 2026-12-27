import { SubmitButton } from "@/components/ui/SubmitButton";
import { ArrowLeft, ChevronDown } from "lucide-react";
import Link from "next/link";
import { CompanyFields } from "@/components/CompanyFields";
import { CompanyList } from "@/components/CompanyList";
import { requireUser } from "@/lib/session";
import { getCompanies } from "@/lib/work";
import { createCompany } from "@/lib/work-actions";

export default async function WorkPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const user = await requireUser();
  const { q = "" } = await searchParams;
  const companies = await getCompanies(user.email, q);

  return (
    <main className="space-y-3">
      <div className="flex items-center gap-3">
        <Link href="/records" aria-label="Back to records" className="btn-light h-10 w-10 p-0">
          <ArrowLeft size={16} />
        </Link>
        <div>
          <h1 className="text-xl leading-tight font-bold">Work</h1>
          <p className="text-xs text-muted">Companies you have worked at and what you did there</p>
        </div>
      </div>

      <details className="card group" open={!q && companies.length === 0}>
        <summary className="flex cursor-pointer items-center justify-between text-sm font-semibold">
          Add a company
          <ChevronDown size={16} className="text-muted group-open:rotate-180" />
        </summary>
        <form action={createCompany} className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <CompanyFields />
          <div className="col-span-full flex justify-end">
            <SubmitButton className="btn">Save company</SubmitButton>
          </div>
        </form>
      </details>

      {q && companies.length === 0 && <p className="card text-sm text-muted">No companies match “{q}”.</p>}
      <CompanyList companies={companies} />
    </main>
  );
}
