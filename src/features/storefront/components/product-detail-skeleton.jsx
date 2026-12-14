export default function ProductDetailSkeleton() {
  return (
    <main
      role="status"
      aria-label="Loading product"
      className="mx-auto w-full max-w-7xl animate-pulse px-md py-md lg:px-xl lg:py-xl"
    >
      <div className="mb-lg hidden h-4 w-64 rounded bg-surface-container lg:block" />

      <div className="grid grid-cols-1 gap-lg lg:grid-cols-12 lg:gap-xl">
        {                      }
        <div className="flex flex-col gap-sm lg:col-span-6 lg:gap-md">
          <div className="aspect-square rounded-lg bg-surface-container" />

          <div className="grid grid-cols-3 gap-sm lg:gap-md">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="aspect-square rounded-md bg-surface-container"
              />
            ))}
          </div>
        </div>

        {                          }
        <div className="flex flex-col gap-lg rounded-lg border border-outline-variant bg-surface p-md lg:col-span-6 lg:p-xl">
          <div className="h-4 w-1/2 rounded bg-surface-container" />

          <div className="h-8 w-full rounded bg-surface-container" />

          <div className="h-7 w-1/3 rounded bg-surface-container" />

          <div className="h-6 w-1/2 rounded bg-surface-container" />

          <div className="h-20 rounded bg-surface-container" />

          <div className="h-12 rounded bg-surface-container" />

          <div className="grid grid-cols-2 gap-md">
            <div className="h-12 rounded bg-surface-container" />
            <div className="h-12 rounded bg-surface-container" />
          </div>
        </div>
      </div>
    </main>
  );
}
