import { Contact, FileText, FolderOpen, Package, StickyNote } from "lucide-react";

const ICONS: Record<string, typeof Contact> = { documents: FileText, contacts: Contact, assets: Package, notes: StickyNote };

export function SectionIcon({ slug }: { slug: string }) {
  const Icon = ICONS[slug] ?? FolderOpen;
  return (
    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-lime/15 text-lime-deep">
      <Icon size={19} />
    </span>
  );
}
