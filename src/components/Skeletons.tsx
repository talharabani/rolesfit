export function StatCardSkeleton() {
  return (
    <div className="flex items-center justify-between rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
      <div className="space-y-2">
        <div className="h-3 w-20 rounded-full animate-shimmer" />
        <div className="h-7 w-12 rounded-md animate-shimmer" />
      </div>
      <div className="h-10 w-10 rounded-lg animate-shimmer" />
    </div>
  );
}

export function JobCardSkeleton() {
  return (
    <div className="flex flex-col justify-between rounded-xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 space-y-2">
            <div className="h-5 w-3/4 rounded-md animate-shimmer" />
            <div className="h-4 w-1/2 rounded-md animate-shimmer" />
          </div>
          <div className="h-14 w-14 shrink-0 rounded-full animate-shimmer" />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <div className="h-6 w-20 rounded-md animate-shimmer" />
          <div className="h-6 w-16 rounded-md animate-shimmer" />
          <div className="h-6 w-24 rounded-md animate-shimmer" />
        </div>
        <div className="mt-4 space-y-2">
          <div className="h-3.5 w-full rounded-md animate-shimmer" />
          <div className="h-3.5 w-5/6 rounded-md animate-shimmer" />
        </div>
      </div>
      <div className="mt-5 flex items-center gap-2 border-t border-neutral-100 pt-4 dark:border-neutral-800">
        <div className="h-9 flex-1 rounded-lg animate-shimmer" />
        <div className="h-9 w-9 rounded-lg animate-shimmer" />
        <div className="h-9 w-9 rounded-lg animate-shimmer" />
      </div>
    </div>
  );
}

export function JobGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <JobCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function TrackerSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, col) => (
        <div
          key={col}
          className="rounded-xl border border-neutral-200 bg-white p-3.5 dark:border-neutral-800 dark:bg-neutral-900"
        >
          <div className="mb-3 h-5 w-24 rounded-md animate-shimmer" />
          <div className="space-y-3">
            <div className="h-24 rounded-lg animate-shimmer" />
            <div className="h-24 rounded-lg animate-shimmer" />
          </div>
        </div>
      ))}
    </div>
  );
}
