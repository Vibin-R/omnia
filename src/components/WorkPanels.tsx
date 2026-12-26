import { Award, ExternalLink, Mail, Phone } from "lucide-react";
import { AddEntry, Editable, Plain } from "@/components/EntryForms";
import { formatDate, formatNumber } from "@/lib/format";
import type { Item } from "@/lib/work";
import { type WorkKind, type WorkSection } from "@/lib/work-sections";

type Props = { company: string; section: WorkSection; items: Item[] };

const day = (value?: string) => (value ? formatDate(new Date(value)) : "");
// Reversed first, so of two entries on the same date the one added later counts as newer.
const newest = (items: Item[], field: string) => [...items].reverse().sort((a, b) => (b.fields[field] ?? "").localeCompare(a.fields[field] ?? ""));
const idsFor = (company: string, item: Item) => ({ company, item: item.id, kind: item.kind });
const Note = ({ text }: { text: string }) => (text ? <span className="mt-1 block text-sm break-words whitespace-pre-wrap text-ink/70">{text}</span> : null);

const SubItems = ({ company, item, label }: { company: string; item: Item; label: string }) => (
  <div className="mt-3 space-y-3 border-l-2 border-lime/40 pl-4">
    {item.subItems.map((s) => (
      <Editable key={s.id} entry={s} ids={{ company, item: item.id, sub: s.id }}>
        <Plain entry={s} />
      </Editable>
    ))}
    <AddEntry key={item.subItems.length} ids={{ company, item: item.id }} label={label} />
  </div>
);

const STATUS: Record<string, string> = { Ongoing: "bg-lime/15 text-lime-deep", Completed: "bg-sun/50", "On hold": "bg-tangerine/20" };

function Projects({ company, section, items }: Props) {
  return (
    <ul className="grid items-start gap-3 xl:grid-cols-2">
      {newest(items, "startDate").map((p) => {
        const { status, startDate, endDate, tech, link } = p.fields;
        return (
          <li key={p.id} className="card">
            <Editable entry={p} ids={idsFor(company, p)} section={section}>
              <span className="flex flex-wrap items-center gap-2">
                <span className="text-base font-bold break-words">{p.title}</span>
                {status && <span className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${STATUS[status] ?? "bg-canvas"}`}>{status}</span>}
              </span>
              {(startDate || endDate) && <span className="block text-xs text-muted">{`${day(startDate) || "?"} to ${day(endDate) || "present"}`}</span>}
              <Note text={p.details} />
              {tech && (
                <span className="mt-2 flex flex-wrap gap-1.5">
                  {tech.split(",").map((t) => t.trim()).filter(Boolean).map((t, i) => (
                    <span key={i} className="rounded-md border border-line bg-canvas px-2 py-0.5 text-[11px] font-medium">
                      {t}
                    </span>
                  ))}
                </span>
              )}
            </Editable>
            {/* Only web addresses become links, never javascript: and the like. */}
            {link && /^https?:\/\//i.test(link) && (
              <a href={link} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-lime-deep">
                <ExternalLink size={12} /> Open link
              </a>
            )}
            <SubItems company={company} item={p} label="Add contribution" />
          </li>
        );
      })}
    </ul>
  );
}

function Achievements({ company, section, items }: Props) {
  return (
    <ul className="card divide-y divide-line">
      {newest(items, "date").map((a) => (
        <li key={a.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sun/40">
            <Award size={18} />
          </span>
          <div className="min-w-0 flex-1">
            <Editable entry={a} ids={idsFor(company, a)} section={section}>
              <span className="block text-sm font-semibold break-words">{a.title}</span>
              <span className="block text-xs text-muted">{[day(a.fields.date), a.fields.givenBy && `from ${a.fields.givenBy}`].filter(Boolean).join(" · ")}</span>
              <Note text={a.details} />
            </Editable>
          </div>
        </li>
      ))}
    </ul>
  );
}

function Salary({ company, section, items }: Props) {
  const rows = newest(items, "effectiveFrom");
  return (
    <ul className="card divide-y divide-line">
      {rows.map((s, i) => {
        const amount = Number(s.fields.amount);
        const before = Number(rows[i + 1]?.fields.amount);
        const change = before ? Math.round(((amount - before) / before) * 1000) / 10 : null;
        return (
          <li key={s.id} className="py-3 first:pt-0 last:pb-0">
            <Editable entry={s} ids={idsFor(company, s)} section={section}>
              <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-lg font-bold">₹{formatNumber(amount)}</span>
                {change !== null && (
                  <span className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${change >= 0 ? "bg-lime/15 text-lime-deep" : "bg-tangerine/20"}`}>
                    {change >= 0 ? "+" : ""}
                    {change}%
                  </span>
                )}
                <span className="text-sm font-semibold break-words">{s.title}</span>
              </span>
              <span className="block text-xs text-muted">From {day(s.fields.effectiveFrom)}</span>
              <Note text={s.details} />
            </Editable>
          </li>
        );
      })}
    </ul>
  );
}

function People({ company, section, items }: Props) {
  return (
    <ul className="grid items-start gap-3 md:grid-cols-2 xl:grid-cols-3">
      {items.map((p) => (
        <li key={p.id} className="card">
          <Editable entry={p} ids={idsFor(company, p)} section={section}>
            <span className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-lime/15 text-sm font-bold text-lime-deep uppercase">{p.title.slice(0, 2)}</span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold break-words">{p.title}</span>
                <span className="block text-xs text-muted">{p.fields.relation}</span>
              </span>
            </span>
            <Note text={p.details} />
          </Editable>
          {p.fields.phone && (
            <a href={`tel:${p.fields.phone}`} className="mt-2 flex items-center gap-2 text-xs">
              <Phone size={12} className="text-muted" /> {p.fields.phone}
            </a>
          )}
          {p.fields.email && (
            <a href={`mailto:${p.fields.email}`} className="mt-1 flex items-center gap-2 text-xs break-all">
              <Mail size={12} className="text-muted" /> {p.fields.email}
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}

function Others({ company, items }: Props) {
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item.id} className="card">
          <Editable entry={item} ids={idsFor(company, item)}>
            <Plain entry={item} />
          </Editable>
          <SubItems company={company} item={item} label="Add sub-item" />
        </li>
      ))}
    </ul>
  );
}

const LAYOUTS: Record<WorkKind, (props: Props) => React.ReactNode> = { project: Projects, achievement: Achievements, salary: Salary, person: People, other: Others };

export function WorkPanel(props: Props) {
  const { company, section, items } = props;
  const Layout = LAYOUTS[section.kind];
  return (
    <>
      <div className="card">
        <AddEntry key={items.length} ids={{ company, kind: section.kind }} section={section} label={section.add} />
      </div>
      {items.length === 0 ? <p className="card text-sm text-muted">{section.empty}</p> : <Layout {...props} />}
    </>
  );
}
