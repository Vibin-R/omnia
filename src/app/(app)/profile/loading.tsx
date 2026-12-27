import { Bone, Card, Page, Title } from "@/components/Skeleton";

export default function Loading() {
  return (
    <Page>
      <div className="max-md:hidden">
        <Title />
      </div>
      <div className="flex flex-col items-center gap-3 pt-4 pb-2 md:hidden">
        <Bone className="h-24 w-24 rounded-full" />
        <Bone className="h-5 w-40" />
      </div>
      <div className="space-y-2.5 md:hidden">
        {Array.from({ length: 4 }, (_, i) => (
          <Bone key={i} className="h-14 rounded-2xl" />
        ))}
      </div>
      <Card />
    </Page>
  );
}
