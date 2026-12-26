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

/** Companies saved with a single `role` get it turned into the first entry of their history. */
async function migrateRoles(owner: string) {
  const old = await Company.find({ owner, role: { $nin: ["", null] } }).lean();
  for (const c of old) {
    await Company.updateOne(
      { _id: c._id, owner, role: c.role },
      { $push: { roles: { title: c.role, from: c.startDate ?? "" } }, $set: { role: "" } },
    );
  }
}

export async function getCompanies(owner: string, query = "") {
  await connectDb();
  await migrateRoles(owner);
  const filter: Record<string, unknown> = { owner };
  if (query) {
    const match = { $regex: query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
    filter.$or = ["name", "roles.title", "roles.details", "location", "details", "items.title", "items.details", "items.subItems.title", "items.subItems.details", ...WORK_FIELD_NAMES.map((n) => `items.fields.${n}`)].map((key) => ({ [key]: match }));
  }
  const rows = await Company.find(filter).sort({ startDate: -1, createdAt: -1 }).limit(100).lean();
  return rows.map(view);
}

export async function getCompany(owner: string, id: string) {
  if (!isValidObjectId(id)) return null;
  await connectDb();
  await migrateRoles(owner);
  const row = await Company.findOne({ _id: id, owner }).lean();
  return row ? view(row) : null;
}

export async function countCompanies(owner: string) {
  await connectDb();
  return Company.countDocuments({ owner });
}
