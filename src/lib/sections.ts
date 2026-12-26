/** Each section is a card on the Records page with its own list and its own extra fields. */
export type Field = { name: string; label: string; type?: "text" | "tel" | "email" | "date"; placeholder?: string };

export type Section = {
  slug: string;
  name: string;
  description: string;
  /** Record categories that belong here. More than one means the form asks which. */
  categories: readonly string[];
  titleLabel: string;
  titlePlaceholder: string;
  fields: Field[];
  expiryLabel?: string;
};

export const SECTIONS: Section[] = [
  {
    slug: "documents",
    name: "Documents",
    description: "Certificates, licences, agreements and policies",
    categories: ["Document"],
    titleLabel: "Document name",
    titlePlaceholder: "Driving licence",
    fields: [
      { name: "issuedBy", label: "Issued by", placeholder: "RTO, University…" },
      { name: "issuedOn", label: "Issued on", type: "date" },
      { name: "location", label: "Where it is kept", placeholder: "Blue folder, Drive…" },
    ],
    expiryLabel: "Expires on",
  },
  {
    slug: "contacts",
    name: "Contacts",
    description: "Family, friends, doctors and other people",
    categories: ["Contact"],
    titleLabel: "Name",
    titlePlaceholder: "Full name",
    fields: [
      { name: "relationship", label: "Relationship", placeholder: "Friend, Doctor…" },
      { name: "phone", label: "Phone", type: "tel" },
      { name: "email", label: "Email", type: "email" },
      { name: "birthday", label: "Birthday", type: "date" },
    ],
  },
  {
    slug: "assets",
    name: "Assets",
    description: "Vehicles, gadgets and property, with warranties",
    categories: ["Asset"],
    titleLabel: "Item",
    titlePlaceholder: "Laptop",
    fields: [
      { name: "model", label: "Brand and model" },
      { name: "serial", label: "Serial number" },
      { name: "boughtOn", label: "Bought on", type: "date" },
    ],
    expiryLabel: "Warranty or insurance ends",
  },
  {
    slug: "notes",
    name: "Notes",
    description: "Quick things you want to remember",
    categories: ["Note"],
    titleLabel: "Title",
    titlePlaceholder: "Gift ideas",
    fields: [],
  },
  {
    slug: "general",
    name: "General",
    description: "Personal, education, career, finance and health",
    categories: ["Personal", "Education", "Career", "Finance", "Health"],
    titleLabel: "Title",
    titlePlaceholder: "Blood group",
    fields: [],
    expiryLabel: "Expires on",
  },
];

export const findSection = (slug: string) => SECTIONS.find((s) => s.slug === slug);
export const sectionOf = (category: string) => SECTIONS.find((s) => s.categories.includes(category));
export const FIELD_NAMES = SECTIONS.flatMap((s) => s.fields.map((f) => f.name));
