import { isValidObjectId } from "mongoose";
import { connectDb } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { WORK_FIELD_NAMES, type WorkKind } from "@/lib/work-sections";
import { Company } from "@/models";

export type SubItem = { id: string; title: string; details: string };
export type Item = SubItem & { kind: WorkKind; fields: Record<string, string>; subItems: SubItem[] };
export type Role = { id: string; title: string; from: string; details: string };
export type CompanyView = {
  id: string;
  name: string;
  /** Newest first. */
  roles: Role[];
  location: string;
  startDate: string;
  endDate: string;
  details: string;
  updatedAt: string;
  items: Item[];
};

type Raw = { _id: unknown; title: string; details?: string };
const item = (r: Raw): SubItem => ({ id: String(r._id), title: r.title, details: r.details ?? "" });

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const view = (c: any): CompanyView => ({
  id: String(c._id),
  name: c.name,
  roles: (c.roles ?? [])
    .map((r: Raw & { from?: string }) => ({ ...item(r), from: r.from ?? "" }))
    .sort((a: Role, b: Role) => b.from.localeCompare(a.from)),
  location: c.location ?? "",
  startDate: c.startDate ?? "",
  endDate: c.endDate ?? "",
  details: c.details ?? "",
  updatedAt: new Date(c.updatedAt).toISOString(),
  items: (c.items ?? []).map((i: Raw & { kind?: WorkKind; fields?: Map<string, string> | Record<string, string>; subItems?: Raw[] }) => ({
    ...item(i),
    kind: i.kind ?? "other",
    fields: i.fields instanceof Map ? Object.fromEntries(i.fields) : (i.fields ?? {}),
    subItems: (i.subItems ?? []).map(item),
  })),
});

export const period = (c: { startDate: string; endDate: string }) =>
  c.startDate || c.endDate
    ? `${c.startDate ? formatDate(new Date(c.startDate)) : "?"} to ${c.endDate ? formatDate(new Date(c.endDate)) : "present"}`
    : "";

const shortDate = (value: string) => formatDate(new Date(value));

/** How long role `index` lasted: up to the next role, the leaving date, or now. */
export function rolePeriod(company: CompanyView, index: number) {
  const { from } = company.roles[index];
  const until = index === 0 ? company.endDate : company.roles[index - 1].from;
  if (!from) return "";
  return `${shortDate(from)} to ${until ? shortDate(until) : "present"}`;
}

type OldRole = { _id: unknown; role?: string | null; startDate?: string | null };

/**
 * Companies saved with a single `role` get it turned into the first entry of their history.
 * Works from rows already read, so the usual visit costs no extra query. True if any changed.
 */
async function migrateRoles(owner: string, rows: OldRole[]) {
  const old = rows.filter((c) => c.role);
  await Promise.all(
    old.map((c) =>
      Company.updateOne({ _id: c._id, owner, role: c.role }, { $push: { roles: { title: c.role, from: c.startDate ?? "" } }, $set: { role: "" } }),
    ),
  );
  return old.length > 0;
}

export async function getCompanies(owner: string, query = "") {
  await connectDb();
  const filter: Record<string, unknown> = { owner };
  if (query) {
    const match = { $regex: query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
    filter.$or = ["name", "role", "roles.title", "roles.details", "location", "details", "items.title", "items.details", "items.subItems.title", "items.subItems.details", ...WORK_FIELD_NAMES.map((n) => `items.fields.${n}`)].map((key) => ({ [key]: match }));
  }
  const read = () => Company.find(filter).sort({ startDate: -1, createdAt: -1 }).limit(100).lean();
  let rows = await read();
  if (await migrateRoles(owner, rows)) rows = await read();
  return rows.map(view);
}

export async function getCompany(owner: string, id: string) {
  if (!isValidObjectId(id)) return null;
  await connectDb();
  const read = () => Company.findOne({ _id: id, owner }).lean();
  let row = await read();
  if (row && (await migrateRoles(owner, [row]))) row = await read();
  return row ? view(row) : null;
}

export async function countCompanies(owner: string) {
  await connectDb();
  return Company.countDocuments({ owner });
}
