import { SubmitButton } from "@/components/ui/SubmitButton";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RecordList } from "@/components/RecordList";
import { SectionIcon } from "@/components/SectionIcon";
import { DateField } from "@/components/ui/DateField";
import { SelectField } from "@/components/ui/SelectField";
import { createRecord } from "@/lib/actions";
import { getRecords } from "@/lib/data";
import { findSection } from "@/lib/sections";
import { requireUser } from "@/lib/session";

export default async function SectionPage({ params, searchParams }: { params: Promise<{ section: string }>; searchParams: Promise<{ q?: string }> }) {
  const user = await requireUser();
  const section = findSection((await params).section);
  if (!section) notFound();
  const { q = "" } = await searchParams;
  const records = await getRecords(user.email, { categories: section.categories, query: q });

  return (
    <main className="space-y-3">
      <div className="flex items-center gap-3">
        <Link href="/records" aria-label="Back to records" className="btn-light h-10 w-10 p-0">
          <ArrowLeft size={16} />
        </Link>
        <SectionIcon slug={section.slug} />
        <div>
          <h1 className="text-xl leading-tight font-bold">{section.name}</h1>
          <p className="text-xs text-muted">{section.description}</p>
        </div>
      </div>

      <form key={section.slug} action={createRecord} className="card grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <input type="hidden" name="section" value={section.slug} />
        <label className="text-xs font-medium">
          {section.titleLabel}
          <input name="title" required maxLength={120} placeholder={section.titlePlaceholder} className="input mt-1" />
        </label>
        {section.categories.length > 1 ? (
          <SelectField label="Category" name="category" options={section.categories} />
        ) : (
          <input type="hidden" name="category" value={section.categories[0]} />
        )}
        {section.fields.map((f) =>
          f.type === "date" ? (
            <DateField key={f.name} label={f.label} name={f.name} />
          ) : (
            <label key={f.name} className="text-xs font-medium">
              {f.label}
              <input name={f.name} type={f.type ?? "text"} maxLength={200} placeholder={f.placeholder} className="input mt-1" />
            </label>
          ),
        )}
        {section.expiryLabel && <DateField label={section.expiryLabel} name="expiresAt" />}
        <label className="col-span-full text-xs font-medium">
          Notes
          <textarea name="details" rows={2} maxLength={5000} className="input mt-1" />
        </label>
        <div className="col-span-full flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-muted">Do not store passwords or ID numbers yet: field encryption is not built.</p>
          <SubmitButton className="btn">Save</SubmitButton>
        </div>
      </form>

      {records.length === 0 && <p className="card text-sm text-muted">{q ? `No records match “${q}”.` : "Nothing here yet. Add your first one above."}</p>}
      <RecordList records={records} />
    </main>
  );
}
