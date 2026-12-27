import { SubmitButton } from "@/components/ui/SubmitButton";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CompanyFields } from "@/components/CompanyFields";
import { ConfirmButton } from "@/components/ConfirmButton";
import { EditPanel } from "@/components/EditPanel";
import { Tabs } from "@/components/ui/Tabs";
import { WorkPanel } from "@/components/WorkPanels";
import { RoleHistory } from "@/components/RoleHistory";
import { matcher } from "@/lib/match";
import { requireUser } from "@/lib/session";
import { getCompany, period } from "@/lib/work";
import { deleteCompany, updateCompany } from "@/lib/work-actions";
import { WORK_SECTIONS } from "@/lib/work-sections";

export default async function CompanyPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ q?: string }> }) {
  const user = await requireUser();
  const company = await getCompany(user.email, (await params).id);
  if (!company) notFound();
  const { q = "" } = await searchParams;
  const matches = matcher(q);
  const roles = company.roles.filter((r) => matches(r.title, r.details));
  const found = company.items.filter((i) => matches(i.title, i.details, ...Object.values(i.fields), ...i.subItems.flatMap((s) => [s.title, s.details])));
  const summary = [company.roles[0]?.title, company.location, period(company)].filter(Boolean).join(" · ");

  return (
    <main className="space-y-3">
      <EditPanel
        key={company.updatedAt}
        label="Edit company details"
        heading={
          <>
            <Link href="/records/work" aria-label="Back to companies" className="btn-light h-10 w-10 p-0">
              <ArrowLeft size={16} />
            </Link>
            <div className="min-w-0 flex-1">
              <h1 className="text-xl leading-tight font-bold break-words">{company.name}</h1>
              <p className="text-xs text-muted">{summary}</p>
            </div>
          </>
        }
        actions={
          <form action={deleteCompany}>
            <input type="hidden" name="company" value={company.id} />
            <ConfirmButton label={`Delete ${company.name}`} title={`Delete "${company.name}"?`} message="Its roles, projects and everything else in it are deleted too. This cannot be undone." />
          </form>
        }
      >
        <form action={updateCompany} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <input type="hidden" name="company" value={company.id} />
          <CompanyFields company={company} />
          <div className="col-span-full flex justify-end">
            <SubmitButton className="btn">Save changes</SubmitButton>
          </div>
        </form>
      </EditPanel>

      {company.details && <p className="card text-sm break-words whitespace-pre-wrap text-ink/70">{company.details}</p>}

      {q && (
        <p className="text-sm">
          {roles.length + found.length === 0 ? "Nothing matches" : `Showing ${roles.length + found.length} matching`} “{q}”.
        </p>
      )}

      <RoleHistory company={company} shown={roles.map((r) => r.id)} />

      <Tabs
        query={q}
        tabs={WORK_SECTIONS.map((section) => {
          const items = found.filter((i) => i.kind === section.kind);
          return { id: section.kind, label: section.tab, count: items.length, panel: <WorkPanel company={company.id} section={section} items={items} /> };
        })}
      />

      <p className="text-xs text-muted">Do not store passwords or ID numbers here: these fields are not encrypted.</p>
    </main>
  );
}
