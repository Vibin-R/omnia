import { FileView } from "@/components/FileView";
import { Bone, Page, Title } from "@/components/Skeleton";

export default function Loading() {
  return (
    <Page>
      <div className="flex flex-wrap items-center gap-2">
        <div className="mr-auto">
          <Title />
        </div>
        <Bone className="h-10 w-10 md:h-9 md:w-32" />
        <Bone className="h-10 w-10 md:h-9 md:w-24" />
      </div>
      <FileView heading={<Bone className="h-4 w-24" />}>
        <div className="card divide-y divide-line p-0 group-data-[view=grid]/files:grid group-data-[view=grid]/files:grid-cols-2 group-data-[view=grid]/files:gap-3 group-data-[view=grid]/files:divide-y-0 group-data-[view=grid]/files:border-0 group-data-[view=grid]/files:bg-transparent md:group-data-[view=grid]/files:grid-cols-3 xl:group-data-[view=grid]/files:grid-cols-5">
          {Array.from({ length: 6 }, (_, i) => (
            <div
              key={i}
              className="flex items-center gap-3 px-4 py-2.5 group-data-[view=grid]/files:flex-col group-data-[view=grid]/files:items-stretch group-data-[view=grid]/files:rounded-2xl group-data-[view=grid]/files:border group-data-[view=grid]/files:border-line group-data-[view=grid]/files:bg-surface group-data-[view=grid]/files:p-3"
            >
              <Bone className="h-9 w-9 group-data-[view=grid]/files:h-20 group-data-[view=grid]/files:w-full" />
              <div className="flex-1 space-y-1.5">
                <Bone className="h-4 w-2/5 group-data-[view=grid]/files:w-4/5" />
                <Bone className="h-3 w-24" />
              </div>
            </div>
          ))}
        </div>
      </FileView>
    </Page>
  );
}
