import type { GoalView } from "@/lib/data";

export function GoalBar({ goal }: { goal: GoalView }) {
  const color = goal.status === "overdue" ? "bg-tangerine" : "bg-lime";
  return (
    <div className="h-2.5 overflow-hidden rounded bg-canvas" role="progressbar" aria-label={goal.title} aria-valuenow={goal.percent} aria-valuemin={0} aria-valuemax={100}>
      <div className={`hatch h-full rounded ${color}`} style={{ width: `${goal.percent}%` }} />
    </div>
  );
}
