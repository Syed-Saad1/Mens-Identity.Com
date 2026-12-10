export function CategorySkeleton() {
  return (
    <div
      aria-label="Loading categories"
      className="animate-pulse space-y-4 rounded-xl border border-slate-200 bg-white p-5"
    >
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="flex items-center gap-4">
          <div className="size-12 rounded-lg bg-slate-200" />

          <div className="flex-1 space-y-2">
            <div className="h-4 w-1/3 rounded bg-slate-200" />
            <div className="h-3 w-1/4 rounded bg-slate-100" />
          </div>

          <div className="h-6 w-16 rounded bg-slate-200" />
        </div>
      ))}
    </div>
  );
}
