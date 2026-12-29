import CartPageHeader from "./cart-page-header";

export default function CartSkeleton() {
  return (
    <main className="flex flex-1 flex-col bg-surface">
      <CartPageHeader />
      <div role="status" aria-label="Loading shopping cart" className="content-frame py-8 lg:py-12">
        <div className="grid animate-pulse grid-cols-1 gap-8 motion-reduce:animate-none lg:grid-cols-[minmax(0,628px)_minmax(280px,320px)] lg:justify-between lg:gap-12">
          <div>
            <div className="mb-4 h-5 w-24 rounded-sm bg-surface-container" />
            {[1, 2, 3].map((item) => (
              <div key={item} className="flex gap-4 border-t border-outline-variant py-4">
                <div className="size-20 shrink-0 rounded-sm bg-surface-container-low" />
                <div className="flex flex-1 flex-col gap-3 pt-2">
                  <div className="h-4 w-2/3 rounded-sm bg-surface-container" />
                  <div className="h-3 w-1/3 rounded-sm bg-surface-container" />
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-4 rounded-sm border border-outline-variant p-6">
            <div className="mb-2 h-5 w-32 rounded-sm bg-surface-container" />
            {[1, 2, 3].map((item) => <div key={item} className="h-5 rounded-sm bg-surface-container-low" />)}
            <div className="h-11 rounded-sm bg-surface-container" />
          </div>
        </div>
      </div>
    </main>
  );
}
