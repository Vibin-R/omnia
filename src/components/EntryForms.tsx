import { SubmitButton } from "@/components/ui/SubmitButton";
import { Pencil, Plus } from "lucide-react";
import { ConfirmButton } from "@/components/ConfirmButton";
import { DateField } from "@/components/ui/DateField";
import { SelectField } from "@/components/ui/SelectField";
import type { Item, SubItem } from "@/lib/work";
import { addEntry, deleteEntry, updateEntry } from "@/lib/work-actions";
import type { WorkSection } from "@/lib/work-sections";

type Ids = { company: string; item?: string; sub?: string; kind?: string };

const Hidden = ({ ids }: { ids: Ids }) => (
  <>
    {Object.entries(ids).map(([name, value]) => (
      <input key={name} type="hidden" name={name} value={value} />
    ))}
  </>
);

/** Inputs for one entry. Without a section it is a plain title and details (sub-items). */
function Fields({ section, entry }: { section?: WorkSection; entry?: SubItem & { fields?: Record<string, string> } }) {
  return (
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      <label className="text-xs font-medium">
        {section?.titleLabel ?? "Title"}
        <input name="title" required maxLength={200} defaultValue={entry?.title} placeholder={section?.titlePlaceholder} className="input mt-1" />
      </label>
      {section?.fields.map((f) => {
        const value = entry?.fields?.[f.name];
        if (f.type === "date") return <DateField key={f.name} label={f.label} name={f.name} required={f.required} defaultValue={value} />;
        if (f.type === "select") return <SelectField key={f.name} label={f.label} name={f.name} options={f.options!} defaultValue={value} />;
        return (
          <label key={f.name} className="text-xs font-medium">
            {f.label}
            <input name={f.name} type={f.type} min={f.type === "number" ? 0 : undefined} step={f.type === "number" ? "any" : undefined} maxLength={200} required={f.required} placeholder={f.placeholder} defaultValue={value} className="input mt-1" />
          </label>
        );
      })}
      <label className="col-span-full text-xs font-medium">
        {section?.detailsLabel ?? "Details"}
        <textarea name="details" rows={2} maxLength={5000} defaultValue={entry?.details} className="input mt-1" />
      </label>
    </div>
  );
}

/** Shows an entry with a pencil that opens its editor, and a delete button. */
export function Editable({ entry, ids, section, children }: { entry: SubItem | Item; ids: Ids; section?: WorkSection; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2">
      {/* Keyed on the content, so the editor closes and refreshes once a change is saved. */}
      <details key={JSON.stringify(entry)} className="min-w-0 flex-1">
        <summary className="flex cursor-pointer items-start gap-2">
          <span className="block min-w-0 flex-1">{children}</span>
          <span className="btn-light text-muted" title="Edit">
            <Pencil size={14} />
          </span>
        </summary>
        <form action={updateEntry} className="mt-3 space-y-2">
          <Hidden ids={ids} />
          <Fields section={section} entry={entry} />
          <SubmitButton className="btn">Save changes</SubmitButton>
        </form>
      </details>
      <form action={deleteEntry}>
        <Hidden ids={ids} />
        <ConfirmButton label={`Delete ${entry.title}`} title={`Delete "${entry.title}"?`} message={ids.sub ? "This cannot be undone." : "Anything listed under it is deleted too. This cannot be undone."} />
      </form>
    </div>
  );
}

/** The usual way to show a title and details. */
export const Plain = ({ entry }: { entry: SubItem }) => (
  <>
    <span className="block text-sm font-semibold break-words">{entry.title}</span>
    {entry.details && <span className="block text-sm break-words whitespace-pre-wrap text-ink/70">{entry.details}</span>}
  </>
);

export function AddEntry({ ids, label, section }: { ids: Ids; label: string; section?: WorkSection }) {
  return (
    <details>
      <summary className="flex w-fit cursor-pointer items-center gap-1 text-xs font-semibold text-lime-deep">
        <Plus size={14} /> {label}
      </summary>
      <form action={addEntry} className="mt-2 space-y-2">
        <Hidden ids={ids} />
        <Fields section={section} />
        <SubmitButton className="btn">{section ? section.add : "Add"}</SubmitButton>
      </form>
    </details>
  );
}
