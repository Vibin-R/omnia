import { CalendarClock, NotebookPen, Plus, Search, Target, TrendingUp } from "lucide-react";
import Link from "next/link";
import { Gauge } from "@/components/Gauge";
import { GoalBar } from "@/components/GoalBar";
import { WeekChart } from "@/components/WeekChart";
import { CATEGORY_COLORS } from "@/lib/constants";
import { getDashboard } from "@/lib/data";
import { formatDate, formatNumber } from "@/lib/format";
import { matcher } from "@/lib/match";
import { requireUser } from "@/lib/session";

const ACTIVITY_ICON = { goal: Target, progress: TrendingUp, record: NotebookPen };

function Title({ title, hint, href, action }: { title: string; hint?: string; href?: string; action?: string }) {
  return (
    <div className="flex items-start justify-between gap-2">
      <div>
        <h2 className="text-sm font-semibold">{title}</h2>
        {hint && <p className="text-xs text-muted">{hint}</p>}
      </div>
      {href && (
        <Link href={href} className="btn-light">
          {action}
        </Link>
      )}
    </div>
  );
}

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const user = await requireUser();
  const d = await getDashboard(user.email);
  const { q = "" } = await searchParams;
  const matches = matcher(q);
  const tracked = d.goals.filter((g) => matches(g.title, g.category));
  const expiring = d.expiring.filter((e) => matches(e.title));
  const recent = d.recent.filter((a) => matches(a.title, a.detail));
  const stats = [
    { label: "Active goals", value: d.counts.active, dot: "bg-lime" },
    { label: "Completed", value: d.counts.completed, dot: "bg-sun" },
    { label: "Overdue", value: d.counts.overdue, dot: "bg-tangerine" },
  ];
  const actions = [
    { label: "New goal", href: "/goals#new", icon: Target },
    { label: "New record", href: "/records", icon: Plus },
    { label: "Progress", href: "/goals", icon: TrendingUp },
    { label: "Search", href: "/records", icon: Search },
  ];

  return (
    <main className="grid items-start gap-3 xl:grid-cols-[minmax(0,1fr)_300px]">
      <h1 className="sr-only">Dashboard</h1>
      {q && (
        <p className="col-span-full text-sm">
          Goal tracker, expiring and recent activity are filtered by “{q}”.
        </p>
      )}
      <div className="min-w-0 space-y-3">
        <section className="card grid gap-5 md:grid-cols-[minmax(0,1fr)_170px]">
          <WeekChart days={d.days} total={d.updatesThisWeek} />
          <dl className="grid content-between gap-3 border-line max-md:grid-cols-3 md:border-l md:pl-5">
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="text-xs text-muted">{s.label}</dt>
                <dd className="flex items-center gap-2 text-2xl font-bold">
                  {s.value}
                  <i className={`h-2 w-2 rounded-full ${s.dot}`} />
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="grid gap-3 md:grid-cols-2">
          <section className="card">
            <Title title="Overall goal progress" hint="Average across all goals" />
            <div className="mt-4 h-4 overflow-hidden rounded bg-canvas">
              <div className="hatch h-full rounded bg-lime" style={{ width: `${d.averagePercent}%` }} />
            </div>
            <p className="mt-1.5 flex justify-between text-xs text-muted">
              <span>{d.averagePercent}%</span>
              <span>100%</span>
            </p>
          </section>
          <section className="card">
            <Title title="Expiring soon" hint="Next 90 days, and anything already expired" />
            {expiring.length === 0 ? (
              <p className="mt-3 text-sm text-muted">{q ? "No match." : "Nothing is expiring. Add an expiry date to a record to be reminded here."}</p>
            ) : (
              <ul className="mt-3 space-y-1.5">
                {expiring.map((e) => (
                  <li key={e.id} className="flex items-center gap-2 text-sm">
                    <CalendarClock size={14} className="shrink-0 text-tangerine" />
                    <span className="min-w-0 flex-1 truncate">{e.title}</span>
                    <span className="text-xs text-muted">{formatDate(e.expiresAt)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="grid gap-3 lg:grid-cols-3">
          <section className="card">
            <Title title="Records" hint="By category" />
            <p className="mt-2 text-2xl font-bold">{formatNumber(d.totalRecords)}</p>
            <div className="mt-2 flex h-4 gap-0.5 overflow-hidden rounded bg-canvas">
              {d.categories.map((c) => (
                <div key={c.name} className="hatch" style={{ width: `${c.percent}%`, backgroundColor: CATEGORY_COLORS[c.name] }} />
              ))}
            </div>
            <ul className="mt-3 space-y-1.5 text-xs">
              {d.categories.map((c) => (
                <li key={c.name} className="flex items-center gap-2">
                  <i className="h-2 w-2 rounded-sm" style={{ background: CATEGORY_COLORS[c.name] }} />
                  <span className="flex-1">{c.name}</span>
                  <span className="text-muted">{c.percent}%</span>
                </li>
              ))}
              {d.categories.length === 0 && <li className="text-muted">No records yet.</li>}
            </ul>
          </section>

          <section className="card">
            <Title title="Goal health" hint="Current status" />
            <div className="mt-6">
              <Gauge percent={d.averagePercent} caption="average progress" />
            </div>
            <p className="mt-4 text-center text-xs text-muted">
              {d.counts.completed} of {d.goals.length} goals fully completed
            </p>
          </section>

          <section className="card">
            <Title title="Goal tracker" href="/goals#new" action="+ Add goal" />
            <ul className="mt-3 space-y-3">
              {tracked.slice(0, 4).map((g) => (
                <li key={g.id}>
                  <p className="mb-1 flex justify-between gap-2 text-xs">
                    <span className="truncate font-medium">{g.title}</span>
                    <span className="shrink-0">
                      <b>{formatNumber(g.current)}</b>
                      <span className="text-muted"> / {formatNumber(g.target)}</span>
                    </span>
                  </p>
                  <GoalBar goal={g} />
                  <p className="mt-0.5 text-[11px] text-muted">
                    {g.status === "completed" ? "Completed" : g.deadline ? `${g.status === "overdue" ? "Was due" : "Due"} ${formatDate(g.deadline)}` : "No deadline"}
                  </p>
                </li>
              ))}
              {tracked.length === 0 && <li className="text-sm text-muted">{q ? "No match." : "Set your first goal to start tracking."}</li>}
            </ul>
          </section>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-1">
        <section className="card">
          <Title title="My profile" hint="Quick actions" />
          <div className="hatch mt-3 flex h-32 flex-col justify-between rounded-xl bg-lime p-4 text-white">
            <span className="text-xs font-semibold">Omnia</span>
            <div>
              <p className="truncate text-base font-bold">{user.name}</p>
              <p className="truncate text-xs text-white/80">{user.email}</p>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-4 gap-2">
            {actions.map(({ label, href, icon: Icon }) => (
              <Link key={label} href={href} className="group text-center text-[11px]">
                <span className="mx-auto mb-1 grid h-11 w-full place-items-center rounded-lg border border-line transition group-hover:border-lime/40 group-hover:bg-hover">
                  <Icon size={16} />
                </span>
                {label}
              </Link>
            ))}
          </div>
        </section>

        <section className="card">
          <Title title="Recent activity" />
          <ul className="mt-3 space-y-3">
            {recent.map((a) => {
              const Icon = ACTIVITY_ICON[a.type];
              return (
                <li key={a.id} className="flex items-center gap-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-canvas">
                    <Icon size={15} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold">{a.title}</p>
                    <p className="truncate text-[11px] text-muted">{a.detail}</p>
                  </div>
                  <span className="text-[11px] text-muted">{formatDate(a.at).replace(/ \d{4}$/, "")}</span>
                </li>
              );
            })}
            {recent.length === 0 && <li className="text-sm text-muted">{q ? "No match." : "Nothing yet."}</li>}
          </ul>
        </section>
      </div>
    </main>
  );
}
