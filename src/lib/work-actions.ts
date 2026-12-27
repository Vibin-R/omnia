"use server";

import { isValidObjectId } from "mongoose";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { connectDb } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { WORK_KINDS, workSection } from "@/lib/work-sections";
import { Activity, Company } from "@/models";

const id = z.string().refine((v) => isValidObjectId(v), "Invalid id");
const date = z.union([z.literal(""), z.iso.date()]);
const companyInput = z.object({
  name: z.string().trim().min(1).max(120),
  location: z.string().trim().max(120),
  startDate: date,
  endDate: date,
  details: z.string().trim().max(5000),
});
const itemInput = z.object({ title: z.string().trim().min(1).max(200), details: z.string().trim().max(5000) });

const roleInput = z.object({ title: z.string().trim().min(1).max(120), from: date, details: z.string().trim().max(5000) });

/** Only the fields that belong to this kind of entry are accepted. */
function entryFields(kind: z.infer<typeof kindInput>, data: Record<string, unknown>) {
  const fields: Record<string, string> = {};
  for (const f of workSection(kind).fields) {
    const rule =
      f.type === "date" ? date : f.type === "number" ? z.string().regex(/^\d{1,12}(\.\d{1,2})?$/) : f.type === "select" ? z.enum(f.options as [string, ...string[]]) : z.string().trim().max(200);
    const value = f.required ? z.string().min(1).pipe(rule).parse(data[f.name]) : rule.parse(data[f.name] ?? "");
    if (value) fields[f.name] = value;
  }
  return fields;
}

const kindInput = z.enum(WORK_KINDS);

async function context(form: FormData) {
  const { email } = await requireUser();
  await connectDb();
  return { owner: email, data: Object.fromEntries(form) };
}

const refresh = () => revalidatePath("/", "layout");

export async function createCompany(form: FormData) {
  const { owner, data } = await context(form);
  const input = companyInput.parse(data);
  const joinedAs = z.string().trim().min(1).max(120).parse(data.role);
  const roles = [{ title: joinedAs, from: input.startDate }];
  const company = await Company.create({ ...input, roles, owner });
  await Activity.create({ owner, type: "record", title: input.name, detail: "Company added" });
  refresh();
  redirect(`/records/work/${company._id}`);
}

export async function updateCompany(form: FormData) {
  const { owner, data } = await context(form);
  await Company.updateOne({ _id: id.parse(data.company), owner }, { $set: companyInput.parse(data) });
  refresh();
}

export async function deleteCompany(form: FormData) {
  const { owner, data } = await context(form);
  await Company.deleteOne({ _id: id.parse(data.company), owner });
  refresh();
  redirect("/records/work");
}

/** Adds an item, or a sub-item when `item` is given. */
export async function addEntry(form: FormData) {
  const { owner, data } = await context(form);
  const filter = { _id: id.parse(data.company), owner };
  const input = itemInput.parse(data);
  if (data.item) {
    await Company.updateOne({ ...filter, "items._id": id.parse(data.item) }, { $push: { "items.$.subItems": input } });
  } else {
    const kind = kindInput.parse(data.kind);
    await Company.updateOne(filter, { $push: { items: { ...input, kind, fields: entryFields(kind, data) } } });
  }
  refresh();
}

/** Edits an item, or a sub-item when `sub` is given. */
export async function updateEntry(form: FormData) {
  const { owner, data } = await context(form);
  const filter = { _id: id.parse(data.company), owner };
  const { title, details } = itemInput.parse(data);
  const item = id.parse(data.item);
  if (data.sub) {
    await Company.updateOne(
      filter,
      { $set: { "items.$[i].subItems.$[s].title": title, "items.$[i].subItems.$[s].details": details } },
      { arrayFilters: [{ "i._id": item }, { "s._id": id.parse(data.sub) }] },
    );
  } else {
    const fields = entryFields(kindInput.parse(data.kind), data);
    await Company.updateOne({ ...filter, "items._id": item }, { $set: { "items.$.title": title, "items.$.details": details, "items.$.fields": fields } });
  }
  refresh();
}

export async function deleteEntry(form: FormData) {
  const { owner, data } = await context(form);
  const filter = { _id: id.parse(data.company), owner };
  const item = id.parse(data.item);
  if (data.sub) {
    await Company.updateOne({ ...filter, "items._id": item }, { $pull: { "items.$.subItems": { _id: id.parse(data.sub) } } });
  } else {
    await Company.updateOne(filter, { $pull: { items: { _id: item } } });
  }
  refresh();
}

/** Adds a role, or edits it when `role` is given. */
export async function saveRole(form: FormData) {
  const { owner, data } = await context(form);
  const filter = { _id: id.parse(data.company), owner };
  const input = roleInput.parse(data);
  if (data.role) {
    await Company.updateOne(
      { ...filter, "roles._id": id.parse(data.role) },
      { $set: { "roles.$.title": input.title, "roles.$.from": input.from, "roles.$.details": input.details } },
    );
  } else {
    await Promise.all([
      Company.updateOne(filter, { $push: { roles: input } }),
      Activity.create({ owner, type: "record", title: input.title, detail: "Role added" }),
    ]);
  }
  refresh();
}

export async function deleteRole(form: FormData) {
  const { owner, data } = await context(form);
  await Company.updateOne({ _id: id.parse(data.company), owner }, { $pull: { roles: { _id: id.parse(data.role) } } });
  refresh();
}
