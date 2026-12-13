export function FlightResultsSkeleton() {
  return (
    <div aria-hidden className="grid gap-4 motion-safe:animate-pulse">
      {[0, 1].map((row) => (
        <div
          key={row}
          className="grid gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-3"
        >
          <div className="h-5 w-24 rounded bg-border" />
          <div className="h-8 rounded bg-border" />
          <div className="h-11 w-32 justify-self-end rounded bg-border" />
        </div>
      ))}
    </div>
  );
}
