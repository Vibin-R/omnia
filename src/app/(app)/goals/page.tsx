import { SubmitButton } from "@/components/ui/SubmitButton";
import { ConfirmButton } from "@/components/ConfirmButton";
import { GoalBar } from "@/components/GoalBar";
import { DateField } from "@/components/ui/DateField";
import { SelectField } from "@/components/ui/SelectField";
import { createGoal, deleteGoal, logProgress } from "@/lib/actions";
import { GOAL_CATEGORIES } from "@/lib/constants";
import { getGoals } from "@/lib/data";
import { formatDate, formatNumber } from "@/lib/format";
import { matcher } from "@/lib/match";
import { requireUser } from "@/lib/session";

const BADGE = { active: "bg-lime/15 text-lime-deep", completed: "bg-sun/50", overdue: "bg-tangerine/20" };

export default async function GoalsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const user = await requireUser();
  const { q = "" } = await searchParams;
  const matches = matcher(q);
  const goals = (await getGoals(user.email)).filter((g) => matches(g.title, g.category, g.unit, g.status));

  return (
    <main className="space-y-3">
      <h1 className="text-xl font-bold">Goals</h1>

      <form id="new" action={createGoal} className="card grid gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr_auto] lg:items-end">
        <label className="text-xs font-medium">
          Goal
          <input name="title" required maxLength={120} placeholder="Save for a house" className="input mt-1" />
        </label>
        <SelectField label="Category" name="category" options={GOAL_CATEGORIES} />
        <label className="text-xs font-medium">
          Target
          <input name="target" type="number" min="1" step="any" required className="input mt-1" />
        </label>
        <label className="text-xs font-medium">
          Unit
          <input name="unit" maxLength={20} placeholder="books, km, ₹" className="input mt-1" />
        </label>
        <DateField label="Deadline" name="deadline" />
        <SubmitButton className="btn">Add goal</SubmitButton>
      </form>

      {goals.length === 0 && <p className="card text-sm text-muted">{q ? `No goals match “${q}”.` : "No goals yet. Add your first one above."}</p>}

      <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {goals.map((g) => (
          <li key={g.id} className="card">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h2 className="truncate text-sm font-semibold">{g.title}</h2>
                <p className="text-xs text-muted">
                  {g.category} · {g.deadline ? `due ${formatDate(g.deadline)}` : "no deadline"}
                </p>
              </div>
              <span className={`rounded-md px-2 py-0.5 text-[11px] font-semibold capitalize ${BADGE[g.status]}`}>{g.status}</span>
            </div>
            <p className="mt-3 mb-1.5 text-sm">
              <b className="text-xl">{formatNumber(g.current)}</b>
              <span className="text-muted">
                {" "}
                of {formatNumber(g.target)} {g.unit} ({g.percent}%)
              </span>
            </p>
            <GoalBar goal={g} />
            <div className="mt-3 flex items-center gap-2">
              <form action={logProgress} className="flex flex-1 gap-2">
                <input type="hidden" name="id" value={g.id} />
                <input key={g.current} name="current" type="number" min="0" step="any" required defaultValue={g.current} aria-label={`Current progress for ${g.title}`} className="input py-1.5" />
                <SubmitButton className="btn-light shrink-0">Update</SubmitButton>
              </form>
              <form action={deleteGoal}>
                <input type="hidden" name="id" value={g.id} />
                <ConfirmButton label={`Delete ${g.title}`} title={`Delete "${g.title}"?`} message="This cannot be undone." />
              </form>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
