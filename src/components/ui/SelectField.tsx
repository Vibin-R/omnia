"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { useFormReset, usePopover } from "@/components/ui/usePopover";

export function SelectField({ label, name, options, defaultValue }: { label: string; name: string; options: readonly string[]; defaultValue?: string }) {
  const initial = defaultValue ?? options[0];
  const [value, setValue] = useState(initial);
  const [active, setActive] = useState(0);
  const { open, setOpen, close, root, trigger, panel } = usePopover();
  const id = useId();
  useFormReset(root, () => setValue(initial));

  useEffect(() => {
    if (open) panel.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [open, active, panel]);

  const show = () => {
    setActive(Math.max(0, options.indexOf(value)));
    setOpen(true);
  };
  const pick = (option: string) => {
    setValue(option);
    close();
  };

  function onKeyDown(e: React.KeyboardEvent) {
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        show();
      }
      return;
    }
    const last = options.length - 1;
    const moves: Record<string, number> = { ArrowDown: Math.min(last, active + 1), ArrowUp: Math.max(0, active - 1), Home: 0, End: last };
    if (e.key in moves) setActive(moves[e.key]);
    else if (e.key === "Enter" || e.key === " ") pick(options[active]);
    else if (e.key === "Escape") close();
    else {
      const match = options.findIndex((o) => e.key.length === 1 && o.toLowerCase().startsWith(e.key.toLowerCase()));
      if (match >= 0) setActive(match);
      return;
    }
    e.preventDefault();
  }

  return (
    <div ref={root} className="relative text-xs font-medium">
      <span id={`${id}-label`}>{label}</span>
      <input type="hidden" name={name} value={value} />
      <button
        ref={trigger}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-labelledby={`${id}-label`}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        onClick={() => (open ? close() : show())}
        onKeyDown={onKeyDown}
        className={`input mt-1 flex cursor-pointer items-center justify-between gap-2 text-left font-normal focus-visible:border-lime focus-visible:ring-2 focus-visible:ring-lime/20 ${open ? "border-lime" : ""}`}
      >
        <span className="truncate">{value}</span>
        <ChevronDown size={15} className={`shrink-0 text-muted ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div ref={panel} id={`${id}-list`} role="listbox" aria-labelledby={`${id}-label`} className="popover max-h-60 w-full min-w-40 overflow-y-auto">
          {options.map((option, i) => (
            <div
              key={option}
              id={`${id}-${i}`}
              role="option"
              aria-selected={option === value}
              onPointerEnter={() => setActive(i)}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => pick(option)}
              className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-sm ${i === active ? "bg-canvas" : ""} ${option === value ? "font-semibold" : "font-normal"}`}
            >
              {option}
              {option === value && <Check size={14} className="text-lime-deep" />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
