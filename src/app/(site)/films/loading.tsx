export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <div className="h-40 animate-pulse rounded-3xl border border-border/70 bg-card/40" />
      <div className="mt-6 h-11 w-full max-w-xl animate-pulse rounded-xl bg-card/60" />
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-2xl border border-border/70 bg-card/40"
          >
            <div className="aspect-[4/3] animate-pulse bg-muted/60" />
            <div className="space-y-2 p-3">
              <div className="h-3 w-3/4 animate-pulse rounded bg-muted/60" />
              <div className="h-2.5 w-1/2 animate-pulse rounded bg-muted/50" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
