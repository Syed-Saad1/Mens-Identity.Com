export default function ProductSkeleton({ count = 6 }) {
  return (
    <div
      role="status"
      aria-label="Loading products"
      className="grid grid-cols-1 gap-lg sm:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse overflow-hidden rounded-md border border-outline-variant bg-surface"
        >
          <div className="aspect-square bg-surface-container" />

          <div className="flex flex-col gap-sm p-md">
            <div className="h-3 w-2/3 rounded bg-surface-container" />

            <div className="h-5 w-full rounded bg-surface-container" />

            <div className="h-3 w-1/2 rounded bg-surface-container" />

            <div className="h-5 w-1/3 rounded bg-surface-container" />
          </div>

          <div className="p-md pt-0">
            <div className="h-10 rounded bg-surface-container" />
          </div>
        </div>
      ))}
    </div>
  );
}
