export default function ProductSkeleton({ count = 6 }) {
  return (
    <div role="status" aria-label="Loading products" className="catalog-grid">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} aria-hidden="true" className="animate-pulse rounded-sm bg-surface px-2 py-4 motion-reduce:animate-none">
          <div className="aspect-[31/39] rounded-sm bg-surface-container-low" />
          <div className="mt-6 h-5 w-3/4 rounded-sm bg-surface-container" />
          <div className="mt-3 flex items-center gap-4">
            <div className="h-7 w-20 rounded-full bg-surface-container" />
            <div className="h-4 w-16 rounded-sm bg-surface-container" />
          </div>
        </div>
      ))}
    </div>
  );
}
