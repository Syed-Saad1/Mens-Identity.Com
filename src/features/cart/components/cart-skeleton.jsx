export default function CartSkeleton() {
  return (
    <main
      role="status"
      aria-label="Loading shopping cart"
      className="mx-auto w-full max-w-7xl animate-pulse px-md py-md lg:px-xl lg:py-xl"
    >
      <div className="mb-lg h-8 w-48 rounded bg-surface-container" />

      <div className="grid grid-cols-1 gap-md lg:grid-cols-12 lg:gap-xl">
        <div className="flex flex-col gap-md lg:col-span-8">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="flex gap-md rounded-md border border-outline-variant bg-surface p-md lg:p-lg"
            >
              <div className="h-20 w-20 shrink-0 rounded bg-surface-container lg:h-24 lg:w-24" />

              <div className="flex flex-1 flex-col gap-sm">
                <div className="h-5 w-3/4 rounded bg-surface-container" />
                <div className="h-4 w-1/2 rounded bg-surface-container" />
                <div className="h-8 w-24 rounded bg-surface-container" />
              </div>
            </div>
          ))}
        </div>

        <div className="flex h-fit flex-col gap-lg rounded-md border border-outline-variant bg-surface p-lg lg:col-span-4">
          <div className="h-6 w-40 rounded bg-surface-container" />

          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="h-5 rounded bg-surface-container" />
          ))}

          <div className="h-12 rounded bg-surface-container" />
        </div>
      </div>
    </main>
  );
}
