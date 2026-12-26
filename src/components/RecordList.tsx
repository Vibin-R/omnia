import { ConfirmButton } from "@/components/ConfirmButton";
import { deleteRecord } from "@/lib/actions";
import { CATEGORY_COLORS } from "@/lib/constants";
import type { getRecords } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { sectionOf } from "@/lib/sections";

type RecordView = Awaited<ReturnType<typeof getRecords>>[number];

export function RecordList({ records }: { records: RecordView[] }) {
  return (
    <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {records.map((r) => {
        const values = (sectionOf(r.category)?.fields ?? []).filter((f) => r.fields[f.name]);
        return (
          <li key={r.id} className="card flex flex-col">
            <div className="flex items-start justify-between gap-2">
              <h2 className="min-w-0 text-sm font-semibold break-words">{r.title}</h2>
              <span className="flex shrink-0 items-center gap-1.5 text-[11px] text-muted">
                <i className="h-2 w-2 rounded-sm" style={{ background: CATEGORY_COLORS[r.category] }} />
                {r.category}
              </span>
            </div>
            {values.length > 0 && (
              <dl className="mt-2 space-y-1 text-xs">
                {values.map((f) => (
                  <div key={f.name} className="flex justify-between gap-3">
                    <dt className="text-muted">{f.label}</dt>
                    <dd className="min-w-0 text-right font-medium break-words">
                      {f.type === "date" ? formatDate(new Date(r.fields[f.name])) : r.fields[f.name]}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            {r.details && <p className="mt-2 text-sm break-words whitespace-pre-wrap text-ink/70">{r.details}</p>}
            <div className="mt-auto flex items-center justify-between pt-3 text-[11px] text-muted">
              <span>
                Added {formatDate(r.createdAt)}
                {r.expiresAt && ` · expires ${formatDate(r.expiresAt)}`}
              </span>
              <form action={deleteRecord}>
                <input type="hidden" name="id" value={r.id} />
                <ConfirmButton label={`Delete ${r.title}`} title={`Delete "${r.title}"?`} message="This cannot be undone." />
              </form>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
