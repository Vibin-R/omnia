/** The kinds of thing recorded against a company. Each has its own tab, fields and layout. */
export type WorkKind = "project" | "achievement" | "salary" | "person" | "other";
export type WorkField = { name: string; label: string; type: "text" | "date" | "number" | "tel" | "email" | "select"; options?: readonly string[]; required?: boolean; placeholder?: string };
export type WorkSection = { kind: WorkKind; tab: string; add: string; empty: string; titleLabel: string; titlePlaceholder: string; detailsLabel: string; fields: WorkField[] };

export const PROJECT_STATUS = ["Ongoing", "Completed", "On hold"] as const;

export const WORK_SECTIONS: WorkSection[] = [
  {
    kind: "project",
    tab: "Projects",
    add: "Add project",
    empty: "No projects yet.",
    titleLabel: "Project name",
    titlePlaceholder: "Payments platform",
    detailsLabel: "What the project was and your part in it",
    fields: [
      { name: "status", label: "Status", type: "select", options: PROJECT_STATUS },
      { name: "startDate", label: "Started on", type: "date" },
      { name: "endDate", label: "Ended on", type: "date" },
      { name: "tech", label: "Tech used (comma separated)", type: "text", placeholder: "React, Node.js, MongoDB" },
      { name: "link", label: "Link", type: "text", placeholder: "https://" },
    ],
  },
  {
    kind: "achievement",
    tab: "Achievements",
    add: "Add achievement",
    empty: "No achievements yet. Add awards, recognition or milestones.",
    titleLabel: "Achievement",
    titlePlaceholder: "Star performer",
    detailsLabel: "What it was for",
    fields: [
      { name: "date", label: "Received on", type: "date", required: true },
      { name: "givenBy", label: "Given by", type: "text", placeholder: "Manager, client, company" },
    ],
  },
  {
    kind: "salary",
    tab: "Salary",
    add: "Add salary change",
    empty: "No salary history yet. Start with your joining salary.",
    titleLabel: "Reason",
    titlePlaceholder: "Joining, appraisal, promotion",
    detailsLabel: "Notes",
    fields: [
      { name: "effectiveFrom", label: "Effective from", type: "date", required: true },
      { name: "amount", label: "Annual CTC (₹)", type: "number", required: true },
    ],
  },
  {
    kind: "person",
    tab: "People",
    add: "Add person",
    empty: "No people yet. Add managers, mentors or teammates to remember.",
    titleLabel: "Name",
    titlePlaceholder: "Full name",
    detailsLabel: "Notes",
    fields: [
      { name: "relation", label: "Who they were", type: "text", placeholder: "Manager, mentor, HR" },
      { name: "phone", label: "Phone", type: "tel" },
      { name: "email", label: "Email", type: "email" },
    ],
  },
  {
    kind: "other",
    tab: "Other notes",
    add: "Add note",
    empty: "Nothing here yet. Use this for anything that does not fit the other tabs.",
    titleLabel: "Title",
    titlePlaceholder: "Title",
    detailsLabel: "Details",
    fields: [],
  },
];

export const WORK_KINDS = WORK_SECTIONS.map((s) => s.kind) as [WorkKind, ...WorkKind[]];
export const workSection = (kind: WorkKind) => WORK_SECTIONS.find((s) => s.kind === kind)!;
export const WORK_FIELD_NAMES = WORK_SECTIONS.flatMap((s) => s.fields.map((f) => f.name));
