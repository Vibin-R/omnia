import { EmploymentDates } from "@/components/EmploymentDates";
import type { CompanyView } from "@/lib/work";

export function CompanyFields({ company }: { company?: CompanyView }) {
  const field = (name: "name" | "location", label: string) => (
    <label className="text-xs font-medium">
      {label}
      <input name={name} required={name === "name"} maxLength={120} defaultValue={company?.[name]} className="input mt-1" />
    </label>
  );
  return (
    <>
      {field("name", "Company name")}
      {!company && (
        <label className="text-xs font-medium">
          Role you joined as
          <input name="role" required maxLength={120} placeholder="Software Engineer" className="input mt-1" />
        </label>
      )}
      {field("location", "Location")}
      <EmploymentDates startDate={company?.startDate} endDate={company?.endDate} current={company ? !company.endDate : false} />
      <label className="col-span-full text-xs font-medium">
        Details
        <textarea name="details" rows={3} maxLength={5000} defaultValue={company?.details} className="input mt-1" />
      </label>
    </>
  );
}
