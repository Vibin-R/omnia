import { Bone, Card, Header, Page } from "@/components/Skeleton";

export default function Loading() {
  return (
    <Page>
      <Header icon={false} />
      <div className="card">
        <Bone className="h-5 w-32" />
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <Card key={i} className="h-40" lines={3} />
        ))}
      </div>
    </Page>
  );
}
