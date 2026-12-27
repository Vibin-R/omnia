/** Placeholder shapes shown while a page loads. They follow each page's own grid. */
export const Bone = ({ className = "" }: { className?: string }) => <div className={`animate-pulse rounded-lg bg-line ${className}`} />;

export const Page = ({ children, className = "space-y-3" }: { children: React.ReactNode; className?: string }) => (
  <main aria-busy="true" aria-label="Loading" className={className}>
    {children}
  </main>
);

export const Title = () => <Bone className="h-7 w-36" />;

/** Back button, optional icon, title and subtitle. */
export const Header = ({ icon = true }: { icon?: boolean }) => (
  <div className="flex items-center gap-3">
    <Bone className="h-10 w-10" />
    {icon && <Bone className="h-10 w-10" />}
    <div className="space-y-1.5">
      <Bone className="h-5 w-40" />
      <Bone className="h-3 w-56 max-w-[60vw]" />
    </div>
  </div>
);

export const Card = ({ className = "", lines = 2 }: { className?: string; lines?: number }) => (
  <div className={`card space-y-3 ${className}`}>
    <Bone className="h-4 w-1/3" />
    {Array.from({ length: lines }, (_, i) => (
      <Bone key={i} className={`h-3 ${i % 2 ? "w-1/2" : "w-4/5"}`} />
    ))}
  </div>
);

export const Form = ({ fields, className }: { fields: number; className: string }) => (
  <div className={`card grid gap-3 ${className}`}>
    {Array.from({ length: fields }, (_, i) => (
      <div key={i} className="space-y-1.5">
        <Bone className="h-3 w-20" />
        <Bone className="h-10 md:h-9" />
      </div>
    ))}
  </div>
);
