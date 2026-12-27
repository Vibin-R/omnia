import { Bone, Card, Header, Page } from "@/components/Skeleton";

export default function Loading() {
  return (
    <Page>
      <Header icon={false} />
      <Card className="h-48" lines={5} />
      <Bone className="h-12 rounded-xl" />
      <Card />
      <div className="grid gap-3 xl:grid-cols-2">
        <Card className="h-40" lines={3} />
        <Card className="h-40" lines={3} />
      </div>
    </Page>
  );
}
