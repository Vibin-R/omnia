"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { signIn, signOut } from "@/auth";
import { GOAL_CATEGORIES } from "@/lib/constants";
import { connectDb } from "@/lib/db";
import { findSection } from "@/lib/sections";
import { requireUser } from "@/lib/session";
import { Activity, Entry, Goal } from "@/models";

export async function signInWithGoogle() {
  await signIn("google", { redirectTo: "/" });
}

export async function signOutAction() {
  await signOut({ redirectTo: "/login" });
}

const optionalDate = z
  .union([z.literal(""), z.iso.date()])
  .transform((v) => (v ? new Date(`${v}T23:59:59`) : null));
const id = z.string().regex(/^[a-f\d]{24}$/i);
const title = z.string().trim().min(1).max(120);

const goalInput = z.object({
  title,
  category: z.enum(GOAL_CATEGORIES),
  target: z.coerce.number().positive().max(1e12),
  unit: z.string().trim().max(20),
  deadline: optionalDate,
});

const recordInput = z.object({
  title,
  details: z.string().trim().max(5000),
  expiresAt: optionalDate.optional(),
});

async function context() {
  const user = await requireUser();
  await connectDb();
  return user.email;
}

const refresh = () => revalidatePath("/", "layout");

export async function createGoal(form: FormData) {
  const owner = await context();
  const data = goalInput.parse(Object.fromEntries(form));
  await Promise.all([Goal.create({ ...data, owner }), Activity.create({ owner, type: "goal", title: data.title, detail: "Goal created" })]);
  refresh();
}

export async function logProgress(form: FormData) {
  const owner = await context();
  const goalId = id.parse(form.get("id"));
  const current = z.coerce.number().min(0).max(1e12).parse(form.get("current"));
  const goal = await Goal.findOneAndUpdate(
    { _id: goalId, owner },
    { $set: { current }, $push: { history: { value: current, at: new Date() } } },
    { returnDocument: "after" },
  );
  if (goal) {
    await Activity.create({ owner, type: "progress", title: goal.title, detail: `Progress: ${current} of ${goal.target} ${goal.unit}`.trim() });
  }
  refresh();
}

export async function deleteGoal(form: FormData) {
  const owner = await context();
  await Goal.deleteOne({ _id: id.parse(form.get("id")), owner });
  refresh();
}

export async function createRecord(form: FormData) {
  const owner = await context();
  const section = findSection(String(form.get("section")));
  if (!section) throw new Error("Unknown record section");

  const data = recordInput.parse(Object.fromEntries(form));
  const category = z.enum(section.categories as [string, ...string[]]).parse(form.get("category"));
  // Only the fields this section defines are accepted.
  const fields: Record<string, string> = {};
  for (const { name } of section.fields) {
    const value = z.string().trim().max(200).parse(form.get(name) ?? "");
    if (value) fields[name] = value;
  }

  await Promise.all([
    Entry.create({ ...data, category, fields, owner }),
    Activity.create({ owner, type: "record", title: data.title, detail: `${category} added` }),
  ]);
  refresh();
}

export async function deleteRecord(form: FormData) {
  const owner = await context();
  await Entry.deleteOne({ _id: id.parse(form.get("id")), owner });
  refresh();
}
