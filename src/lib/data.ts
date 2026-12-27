import { connectDb } from "@/lib/db";
import { FIELD_NAMES } from "@/lib/sections";
import { Activity, Entry, Goal } from "@/models";

export type GoalView = {
  id: string;
  title: string;
  category: string;
  target: number;
  current: number;
  unit: string;
  deadline: Date | null;
  percent: number;
  status: "active" | "completed" | "overdue";
};

export async function getGoals(owner: string): Promise<GoalView[]> {
  await connectDb();
  const goals = await Goal.find({ owner }).select("-history").sort({ createdAt: -1 }).batchSize(1000).lean();
  const now = Date.now();
  return goals.map((g) => {
    const percent = Math.min(100, Math.round((g.current / g.target) * 100));
    const status = g.current >= g.target ? "completed" : g.deadline && g.deadline.getTime() < now ? "overdue" : "active";
    return {
      id: String(g._id),
      title: g.title,
      category: g.category,
      target: g.target,
      current: g.current,
      unit: g.unit,
      deadline: g.deadline ?? null,
      percent,
      status,
    };
  });
}

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export async function getRecords(owner: string, { query = "", categories }: { query?: string; categories?: readonly string[] } = {}) {
  await connectDb();
  const filter: Record<string, unknown> = { owner };
  if (categories) filter.category = { $in: categories };
  if (query) {
    const match = new RegExp(escapeRegex(query.slice(0, 80)), "i");
    filter.$or = ["title", "details", "category", ...FIELD_NAMES.map((n) => `fields.${n}`)].map((key) => ({ [key]: match }));
  }
  const records = await Entry.find(filter).sort({ createdAt: -1 }).limit(200).batchSize(200).lean();
  return records.map((r) => ({
    id: String(r._id),
    title: r.title,
    category: r.category,
    details: r.details,
    expiresAt: r.expiresAt ?? null,
    // lean() may hand a Map back as a plain object.
    fields: (r.fields instanceof Map ? Object.fromEntries(r.fields) : (r.fields ?? {})) as Record<string, string>,
    createdAt: r.createdAt as Date,
  }));
}

export async function getCategoryCounts(owner: string) {
  await connectDb();
  const rows = await Entry.aggregate<{ _id: string; count: number }>([{ $match: { owner } }, { $group: { _id: "$category", count: { $sum: 1 } } }]);
  return Object.fromEntries(rows.map((r) => [r._id, r.count])) as Record<string, number>;
}

export async function getDashboard(owner: string) {
  await connectDb();
  const startOfWeek = new Date();
  startOfWeek.setHours(0, 0, 0, 0);
  startOfWeek.setDate(startOfWeek.getDate() - 6);
  const soon = new Date(Date.now() + 90 * 86400_000);

  const [goals, week, recent, expiring, byCategory] = await Promise.all([
    getGoals(owner),
    Activity.find({ owner, at: { $gte: startOfWeek } }).select("type at").batchSize(5000).lean(),
    Activity.find({ owner }).sort({ at: -1 }).limit(7).lean(),
    Entry.find({ owner, expiresAt: { $ne: null, $lte: soon } }).sort({ expiresAt: 1 }).limit(3).lean(),
    Entry.aggregate<{ _id: string; count: number }>([{ $match: { owner } }, { $group: { _id: "$category", count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
  ]);
  const totalRecords = byCategory.reduce((sum, c) => sum + c.count, 0);

  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(startOfWeek);
    date.setDate(date.getDate() + i);
    const items = week.filter((a) => a.at.toDateString() === date.toDateString());
    const count = (type: string) => items.filter((a) => a.type === type).length;
    return { date, progress: count("progress"), record: count("record"), goal: count("goal") };
  });

  return {
    goals,
    days,
    totalRecords,
    updatesThisWeek: week.length,
    averagePercent: goals.length ? Math.round(goals.reduce((sum, g) => sum + g.percent, 0) / goals.length) : 0,
    counts: {
      active: goals.filter((g) => g.status === "active").length,
      completed: goals.filter((g) => g.status === "completed").length,
      overdue: goals.filter((g) => g.status === "overdue").length,
    },
    categories: byCategory.map((c) => ({ name: c._id, count: c.count, percent: Math.round((c.count / totalRecords) * 100) })),
    expiring: expiring.map((e) => ({ id: String(e._id), title: e.title, expiresAt: e.expiresAt! })),
    recent: recent.map((a) => ({ id: String(a._id), type: a.type, title: a.title, detail: a.detail, at: a.at })),
  };
}
