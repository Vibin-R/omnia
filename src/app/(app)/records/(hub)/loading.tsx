import { Card, Page, Title } from "@/components/Skeleton";

export default function Loading() {
  return (
    <Page>
      <Title />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <Card key={i} className="h-40" />
        ))}
      </div>
    </Page>
  );
}
