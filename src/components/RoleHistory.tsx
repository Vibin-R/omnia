import { SubmitButton } from "@/components/ui/SubmitButton";
import { Pencil, Plus } from "lucide-react";
import { DateField } from "@/components/ui/DateField";
import { ConfirmButton } from "@/components/ConfirmButton";
import { type CompanyView, type Role, rolePeriod } from "@/lib/work";
import { deleteRole, saveRole } from "@/lib/work-actions";

function RoleForm({ company, role, from, submit }: { company: string; role?: Role; from?: string; submit?: string }) {
  return (
    <form action={saveRole} className="mt-2 grid gap-2 sm:grid-cols-2">
      <input type="hidden" name="company" value={company} />
      {role && <input type="hidden" name="role" value={role.id} />}
      <label className="text-xs font-medium">
        Role
        <input name="title" required maxLength={120} defaultValue={role?.title} placeholder="Senior Software Engineer" className="input mt-1" />
      </label>
      <DateField label="From" name="from" required defaultValue={role?.from ?? from} />
      <label className="col-span-full text-xs font-medium">
        Details
        <textarea name="details" rows={2} maxLength={5000} defaultValue={role?.details} placeholder="Promotion notes, responsibilities, salary change…" className="input mt-1" />
      </label>
      <div className="col-span-full">
        <SubmitButton className="btn">{role ? "Save changes" : (submit ?? "Add role")}</SubmitButton>
      </div>
    </form>
  );
}

/** `shown` hides roles without renumbering them: dates and "Joined as" depend on the full list. */
export function RoleHistory({ company, shown }: { company: CompanyView; shown: string[] }) {
  return (
    <section className="card">
      <h2 className="text-sm font-bold">Roles and promotions</h2>

      {company.roles.length > 0 && (
        <ol className="mt-3">
          {company.roles.map((role, i) => (
            <li key={role.id} hidden={!shown.includes(role.id)} className="relative border-l-2 border-line pb-4 pl-4 last:pb-1">
              <span className={`absolute top-1.5 -left-[5px] h-2 w-2 rounded-full ${i === 0 ? "bg-lime" : "bg-muted"}`} />
              <div className="flex items-start gap-2">
                <details key={`${role.title}\n${role.from}\n${role.details}`} className="min-w-0 flex-1">
                  <summary className="flex cursor-pointer list-none items-start gap-2">
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold break-words">
                        {role.title}
                        {i === company.roles.length - 1 && <span className="ml-2 rounded-md bg-lime/15 px-1.5 py-0.5 text-[10px] text-lime-deep">Joined as</span>}
                      </span>
                      <span className="block text-xs text-muted">{rolePeriod(company, i)}</span>
                      {role.details && <span className="mt-1 block text-sm break-words whitespace-pre-wrap text-ink/70">{role.details}</span>}
                    </span>
                    <span className="btn-light text-muted" title="Edit">
                      <Pencil size={14} />
                    </span>
                  </summary>
                  <RoleForm company={company.id} role={role} />
                </details>
                <form action={deleteRole}>
                  <input type="hidden" name="company" value={company.id} />
                  <input type="hidden" name="role" value={role.id} />
                  <ConfirmButton label={`Delete role ${role.title}`} title={`Delete the role "${role.title}"?`} message="This cannot be undone." />
                </form>
              </div>
            </li>
          ))}
        </ol>
      )}

      {company.roles.length === 0 ? (
        // Only companies saved without a role get here; ask for it first.
        <div className="mt-2">
          <p className="text-xs text-muted">Add the role you joined as. Promotions come after it.</p>
          <RoleForm company={company.id} from={company.startDate} submit="Save joining role" />
        </div>
      ) : (
        <details key={company.roles.length} className="mt-2">
          <summary className="flex w-fit cursor-pointer list-none items-center gap-1 text-xs font-semibold text-lime-deep">
            <Plus size={14} /> Add promotion or role change
          </summary>
          <RoleForm company={company.id} />
        </details>
      )}
    </section>
  );
}
