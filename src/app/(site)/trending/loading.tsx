export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <div className="h-44 animate-pulse rounded-3xl border border-border/70 bg-card/40" />
      <div className="mt-6 flex flex-wrap gap-2">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="h-7 w-20 animate-pulse rounded-full bg-card/60" />
        ))}
      </div>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
        {Array.from({ length: 10 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-2xl border border-border/70 bg-card/40"
          >
            <div className="aspect-[2/3] animate-pulse bg-muted/60" />
            <div className="space-y-2 p-3">
              <div className="h-2.5 w-full animate-pulse rounded bg-muted/60" />
              <div className="h-2.5 w-2/3 animate-pulse rounded bg-muted/50" />
              <div className="h-6 w-full animate-pulse rounded-lg bg-muted/50" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
