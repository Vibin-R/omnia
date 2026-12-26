import { weekday } from "@/lib/format";

type Day = { date: Date; progress: number; record: number; goal: number };

const SERIES = [
  { key: "progress", label: "Progress", color: "var(--color-sun)" },
  { key: "record", label: "Records", color: "var(--color-lime)" },
  { key: "goal", label: "New goals", color: "var(--color-tangerine)" },
] as const;

export function WeekChart({ days, total }: { days: Day[]; total: number }) {
  const max = Math.max(4, ...days.map((d) => d.progress + d.record + d.goal));
  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-3xl font-bold tracking-tight">{total}</p>
          <p className="text-xs text-muted">Updates in the last 7 days</p>
        </div>
        <ul className="flex gap-3 text-xs">
          {SERIES.map((s) => (
            <li key={s.key} className="flex items-center gap-1.5">
              <i className="h-2 w-2 rounded-sm" style={{ background: s.color }} />
              {s.label}
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-4 flex h-44 items-end gap-2 sm:gap-5">
        {days.map((d) => {
          const sum = d.progress + d.record + d.goal;
          return (
            <div key={d.date.toISOString()} className="flex h-full flex-1 flex-col items-center gap-2">
              <div
                className="flex w-full max-w-10 flex-1 flex-col justify-end gap-0.5"
                title={`${weekday(d.date)}: ${d.progress} progress, ${d.record} records, ${d.goal} new goals`}
              >
                {sum === 0 ? (
                  <div className="h-1/4 rounded-md bg-canvas" />
                ) : (
                  SERIES.map((s) => d[s.key] > 0 && <div key={s.key} className="hatch rounded-md" style={{ height: `${(d[s.key] / max) * 100}%`, backgroundColor: s.color }} />)
                )}
              </div>
              <span className="text-[11px] text-muted">{weekday(d.date)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
