import { Card, Page } from "@/components/Skeleton";

export default function Loading() {
  return (
    <Page className="grid items-start gap-3 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="min-w-0 space-y-3">
        <Card className="h-72" />
        <div className="grid gap-3 md:grid-cols-2">
          <Card className="h-32" />
          <Card className="h-32" />
        </div>
        <div className="grid gap-3 lg:grid-cols-3">
          <Card className="h-60" />
          <Card className="h-60" />
          <Card className="h-60" />
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-1">
        <Card className="h-72" />
        <Card className="h-72" lines={6} />
      </div>
    </Page>
  );
}
