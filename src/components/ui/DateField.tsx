"use client";

import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { useFormReset, usePopover } from "@/components/ui/usePopover";
import { formatDate } from "@/lib/format";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Values are "YYYY-MM-DD" in local time, the same format a native date input submits.
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const parse = (value: string) => {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const addMonths = (date: Date, n: number) => {
  const end = new Date(date.getFullYear(), date.getMonth() + n + 1, 0).getDate();
  return new Date(date.getFullYear(), date.getMonth() + n, Math.min(date.getDate(), end));
};

export function DateField({ label, name, defaultValue = "", required }: { label: string; name: string; defaultValue?: string; required?: boolean }) {
  const [value, setValue] = useState(defaultValue);
  const [cursor, setCursor] = useState(() => new Date(2000, 0, 1)); // the focused day
  const [view, setView] = useState<"days" | "months" | "years">("days");
  const [missing, setMissing] = useState(false);
  const { open, setOpen, close, root, trigger, panel } = usePopover();
  const id = useId();
  useFormReset(root, () => {
    setValue(defaultValue);
    setMissing(false);
  });

  // Keep keyboard focus on the highlighted day.
  useEffect(() => {
    if (open && view === "days" && panel.current?.contains(document.activeElement) && document.activeElement?.hasAttribute("data-day")) {
      panel.current.querySelector<HTMLElement>(`[data-day="${iso(cursor)}"]`)?.focus();
    }
  }, [cursor, open, view, panel]);

  const show = () => {
    setCursor(value ? parse(value) : new Date());
    setView("days");
    setOpen(true);
  };
  const pick = (next: string) => {
    setValue(next);
    setMissing(false);
    close();
  };

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const decade = year - (year % 12);
  const step = view === "days" ? 1 : view === "months" ? 12 : 144;
  const offset = (new Date(year, month, 1).getDay() + 6) % 7; // weeks start on Monday
  const days = Array.from({ length: 42 }, (_, i) => new Date(year, month, 1 - offset + i));
  const today = open ? iso(new Date()) : "";

  function onDayKey(e: React.KeyboardEvent) {
    const by: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (e.key in by) setCursor(new Date(year, month, cursor.getDate() + by[e.key]));
    else if (e.key === "PageUp" || e.key === "PageDown") setCursor(addMonths(cursor, e.key === "PageUp" ? -1 : 1));
    else return;
    e.preventDefault();
  }

  const cell = "cursor-pointer rounded-lg hover:bg-canvas";
  const chosen = "bg-lime font-semibold text-white hover:bg-lime-deep";

  return (
    <div
      ref={root}
      className="relative text-xs font-medium"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.preventDefault();
          close();
        }
      }}
    >
      <span id={`${id}-label`}>{label}</span>
      {/* Carries the value, and lets the form enforce `required` without the browser's own bubble. */}
      <input
        name={name}
        value={value}
        onChange={() => {}}
        required={required}
        tabIndex={-1}
        aria-hidden="true"
        onInvalid={(e) => {
          e.preventDefault();
          setMissing(true);
          trigger.current?.focus();
        }}
        className="pointer-events-none absolute bottom-0 left-0 h-px w-px opacity-0"
      />
      <button
        ref={trigger}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-labelledby={`${id}-label ${id}-value`}
        onClick={() => (open ? close() : show())}
        className={`input mt-1 flex cursor-pointer items-center justify-between gap-2 text-left font-normal focus-visible:border-lime focus-visible:ring-2 focus-visible:ring-lime/20 ${open ? "border-lime" : ""} ${missing ? "border-tangerine" : ""}`}
      >
        <span id={`${id}-value`} className={`truncate ${value ? "" : "text-muted"}`}>
          {value ? formatDate(parse(value)) : "Select date"}
        </span>
        <CalendarDays size={15} className="shrink-0 text-muted" />
      </button>
      {missing && <span className="mt-1 block text-tangerine">Choose a date</span>}

      {open && (
        <div ref={panel} role="dialog" aria-label={label} className="popover w-68 p-3">
          <div className="mb-2 flex items-center justify-between gap-1">
            <button type="button" aria-label="Previous" className={`${cell} p-1.5`} onClick={() => setCursor(addMonths(cursor, -step))}>
              <ChevronLeft size={15} />
            </button>
            <button type="button" className={`${cell} px-2 py-1 text-sm font-semibold`} onClick={() => setView(view === "days" ? "months" : view === "months" ? "years" : "days")}>
              {view === "days" ? `${MONTHS[month]} ${year}` : view === "months" ? year : `${decade} to ${decade + 11}`}
            </button>
            <button type="button" aria-label="Next" className={`${cell} p-1.5`} onClick={() => setCursor(addMonths(cursor, step))}>
              <ChevronRight size={15} />
            </button>
          </div>

          {view === "days" && (
            <div className="grid grid-cols-7 gap-0.5 text-center">
              {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
                <span key={d} className="py-1 text-[11px] text-muted">
                  {d}
                </span>
              ))}
              {days.map((day) => {
                const key = iso(day);
                return (
                  <button
                    key={key}
                    type="button"
                    data-day={key}
                    aria-label={formatDate(day)}
                    aria-pressed={key === value}
                    tabIndex={key === iso(cursor) ? 0 : -1}
                    autoFocus={key === iso(cursor)}
                    onKeyDown={onDayKey}
                    onClick={() => pick(key)}
                    className={`h-8 text-xs ${cell} ${key === value ? chosen : day.getMonth() === month ? "" : "text-muted/60"} ${key === today && key !== value ? "ring-1 ring-lime ring-inset" : ""}`}
                  >
                    {day.getDate()}
                  </button>
                );
              })}
            </div>
          )}

          {view !== "days" && (
            <div className="grid grid-cols-3 gap-1">
              {Array.from({ length: 12 }, (_, i) => {
                const selected = view === "months" ? i === month : decade + i === year;
                return (
                  <button
                    key={i}
                    type="button"
                    className={`py-2.5 text-sm ${cell} ${selected ? chosen : ""}`}
                    onClick={() => {
                      setCursor(addMonths(cursor, view === "months" ? i - month : (decade + i - year) * 12));
                      setView(view === "months" ? "days" : "months");
                    }}
                  >
                    {view === "months" ? MONTHS[i] : decade + i}
                  </button>
                );
              })}
            </div>
          )}

          <div className="mt-2 flex justify-between border-t border-line pt-2">
            <button type="button" className={`${cell} px-2 py-1 text-muted`} onClick={() => pick("")}>
              Clear
            </button>
            <button type="button" className={`${cell} px-2 py-1 font-semibold text-lime-deep`} onClick={() => pick(iso(new Date()))}>
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
