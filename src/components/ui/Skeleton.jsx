export default function Skeleton({ className = "" }) {
  return <div className={`animate-pulse rounded-lg bg-black/[.06] dark:bg-white/[.08] ${className}`} />;
}

export function TableSkeleton({ rows = 5, columns = 5 }) {
  return (
    <div className="overflow-hidden rounded-xl border border-black/8 bg-white shadow-sm dark:border-white/10 dark:bg-zinc-900">
      <div className="divide-y divide-black/8 dark:divide-white/10">
        {Array.from({ length: rows }).map((_, row) => (
          <div key={row} className="flex items-center gap-4 px-4 py-3.5">
            {Array.from({ length: columns }).map((__, col) => (
              <Skeleton key={col} className={`h-4 ${col === 0 ? "w-24" : "flex-1"}`} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function CardsSkeleton({ count = 4, className = "" }) {
  return (
    <div className={`grid grid-cols-2 gap-2.5 lg:grid-cols-4 ${className}`}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-2xl border border-black/8 bg-white p-3.5 shadow-sm dark:border-white/10 dark:bg-zinc-900"
        >
          <Skeleton className="mb-3 h-3.5 w-20" />
          <Skeleton className="h-7 w-24" />
        </div>
      ))}
    </div>
  );
}
