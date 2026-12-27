import { Card, Form, Header, Page } from "@/components/Skeleton";

export default function Loading() {
  return (
    <Page>
      <Header />
      <Form fields={5} className="sm:grid-cols-2 lg:grid-cols-3" />
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <Card key={i} className="h-36" />
        ))}
      </div>
    </Page>
  );
}
