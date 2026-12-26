"use client";

import { useRef, useState } from "react";
import { DateField } from "@/components/ui/DateField";
import { useFormReset } from "@/components/ui/usePopover";

/** Joining and leaving dates. While "currently working here" is ticked there is no leaving date to send. */
export function EmploymentDates({ startDate, endDate, current: initial = false }: { startDate?: string; endDate?: string; current?: boolean }) {
  const [current, setCurrent] = useState(initial);
  const box = useRef<HTMLLabelElement>(null);
  useFormReset(box, () => setCurrent(initial));

  return (
    <>
      <DateField label="Joined on" name="startDate" defaultValue={startDate} required />
      {current ? <input type="hidden" name="endDate" value="" /> : <DateField label="Left on" name="endDate" defaultValue={endDate} required />}
      <label ref={box} className="col-span-full flex w-fit cursor-pointer items-center gap-2 text-sm font-medium">
        <input type="checkbox" checked={current} onChange={(e) => setCurrent(e.target.checked)} className="check" />
        I am currently working here
      </label>
    </>
  );
}
