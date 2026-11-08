export function HomeSkeleton() {
  return (
    <div className="grid flex-1 items-end gap-16 px-6 pb-16 md:grid-cols-2 md:px-12 md:pb-24">
      <div>
        <div className="h-16 max-w-md animate-pulse bg-foreground/5" />
        <div className="mt-4 h-16 max-w-sm animate-pulse bg-foreground/5" />
        <div className="mt-12 h-4 w-36 animate-pulse bg-foreground/5" />
      </div>
      <div className="aspect-[4/5] max-h-[72vh] animate-pulse bg-foreground/5" />
    </div>
  );
}

export function AboutSkeleton() {
  return (
    <div className="grid md:grid-cols-2">
      <div className="p-6 md:p-10">
        <div className="aspect-[3/4] animate-pulse bg-foreground/5 md:min-h-[78vh]" />
      </div>
      <div className="space-y-8 px-6 py-12 md:px-12">
        <div className="h-3 w-24 animate-pulse bg-foreground/5" />
        <div className="h-24 animate-pulse bg-foreground/5" />
        <div className="h-3 w-24 animate-pulse bg-foreground/5" />
        <div className="h-24 animate-pulse bg-foreground/5" />
      </div>
    </div>
  );
}

export function PortfolioSkeleton() {
  return (
    <div className="px-6 py-8 md:px-12">
      <div className="h-12 w-48 animate-pulse bg-foreground/5" />
      <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="aspect-[4/5] animate-pulse bg-foreground/5" />
        ))}
      </div>
    </div>
  );
}

export function SeriesSkeleton() {
  return (
    <div>
      <div className="px-6 pt-8 md:px-12">
        <div className="h-4 w-24 animate-pulse bg-foreground/5" />
        <div className="mt-6 h-14 w-64 animate-pulse bg-foreground/5" />
      </div>
      <div className="mt-10 h-16 animate-pulse bg-foreground/5" />
      <div className="grid grid-cols-1 gap-8 px-6 py-12 sm:grid-cols-2 md:px-12 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="aspect-[4/5] animate-pulse bg-foreground/5" />
        ))}
      </div>
    </div>
  );
}

export function AdminSkeleton() {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-6 py-16">
      <div className="h-10 w-40 animate-pulse bg-foreground/5" />
      <div className="h-28 animate-pulse bg-foreground/5" />
      <div className="h-28 animate-pulse bg-foreground/5" />
    </div>
  );
}
