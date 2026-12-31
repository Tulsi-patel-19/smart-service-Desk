export function StatCardsSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {[1, 2, 3, 4].map((item) => (
        <div
          key={item}
          className="animate-pulse rounded-xl border border-slate-200/80 bg-white p-5"
        >
          <div className="flex items-start justify-between">
            <div className="space-y-3">
              <div className="h-3.5 w-24 rounded bg-slate-200" />
              <div className="h-8 w-16 rounded bg-slate-200" />
            </div>
            <div className="h-10 w-10 rounded-lg bg-slate-100" />
          </div>
          <div className="mt-5 h-3 w-36 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="divide-y divide-slate-100">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="flex animate-pulse items-center gap-4 px-5 py-4">
          <div className="h-4 w-20 rounded bg-slate-200" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-3/5 rounded bg-slate-200" />
            <div className="h-3 w-2/5 rounded bg-slate-100" />
          </div>
          <div className="hidden h-5 w-20 rounded-full bg-slate-100 sm:block" />
          <div className="hidden h-5 w-16 rounded bg-slate-100 md:block" />
          <div className="h-4 w-16 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}
