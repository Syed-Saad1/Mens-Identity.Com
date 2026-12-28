export default function ProductDetailSkeleton() {
  return (
    <main role="status" aria-label="Loading product" className="w-full flex-1 animate-pulse bg-surface">
      <div className="w-full bg-surface-container-low">
        <div className="content-frame flex min-h-12 items-center">
          <div className="h-4 w-56 rounded bg-surface-container" />
        </div>
      </div>
      <div className="content-frame py-8 lg:py-10">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,534fr)_minmax(0,384fr)] lg:gap-[clamp(32px,8vw,120px)]">
          <div className="aspect-[534/574] rounded-sm bg-surface-container-low" />
          <div className="flex flex-col gap-6">
            <div className="h-7 w-3/4 rounded bg-surface-container" />
            <div className="h-6 w-20 rounded-full bg-surface-container" />
            <div className="h-6 w-24 rounded bg-surface-container" />
            <div className="h-12 w-32 rounded bg-surface-container" />
            <div className="h-14 w-48 rounded bg-surface-container" />
            <div className="h-14 w-40 rounded bg-surface-container" />
            <div className="h-11 rounded bg-surface-container" />
          </div>
        </div>
      </div>
    </main>
  );
}
