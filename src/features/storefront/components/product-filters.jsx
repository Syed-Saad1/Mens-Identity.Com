import { Skeleton, SkeletonStatus } from "@/components/ui/skeleton";

const checkboxClass =
  "size-4 shrink-0 rounded-sm accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";

const priceInputClass =
  "min-h-10 w-full min-w-0 rounded-md border border-outline-variant bg-surface px-2 text-sm text-on-surface tabular-nums";

export default function ProductFilters({
  categories = [],
  filter,
  isLoading,
  isError,
  onRetry,
}) {
  return (
    <aside
      aria-label="Product filters"
      className="flex flex-col gap-6 rounded-md border border-outline-variant bg-surface p-4 pt-6 pb-8"
    >
      <fieldset className="min-w-0">
        <legend className="mb-3 text-sm font-medium text-on-surface">
          Categories
        </legend>
        {isLoading && (
          <SkeletonStatus label="Loading product categories" className="space-y-3 py-1">
            {[0, 1, 2, 3].map((item) => <div key={item} className="flex items-center gap-2"><Skeleton className="size-4" /><Skeleton className="h-3.5 w-28" /></div>)}
          </SkeletonStatus>
        )}
        {isError && (
          <button
            type="button"
            onClick={onRetry}
            className="min-h-10 text-left text-sm text-on-surface-variant underline"
          >
            Unable to load categories. Retry
          </button>
        )}
        {!isLoading && !isError && categories.length === 0 && (
          <p className="text-sm text-on-surface-variant">
            No categories available.
          </p>
        )}
        {categories.map((category) => {
          const checked = filter.filters.categories.includes(category.slug);
          return (
            <label
              key={category.id}
              className="flex min-h-11 cursor-pointer items-center gap-2.5 border-b border-divider px-1 text-sm leading-5 text-on-surface-variant"
            >
              <input
                type="checkbox"
                checked={checked}
                disabled={!checked && filter.filters.categories.length >= 20}
                onChange={() => filter.toggleCategory(category.slug)}
                className={checkboxClass}
              />
              <span className="min-w-0 break-words">{category.name}</span>
              {category.productCount != null && (
                <span className="ml-auto text-xs tabular-nums">
                  {category.productCount}
                </span>
              )}
            </label>
          );
        })}
      </fieldset>

      <fieldset className="min-w-0">
        <legend className="mb-2 text-sm font-medium text-on-surface">
          Availability
        </legend>
        <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm text-on-surface-variant">
          <input
            type="checkbox"
            checked={filter.filters.inStock}
            onChange={filter.toggleInStock}
            className={checkboxClass}
          />
          In stock only
        </label>
        <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm text-on-surface-variant">
          <input
            type="checkbox"
            checked={filter.filters.discounted}
            onChange={filter.toggleDiscounted}
            className={checkboxClass}
          />
          On sale
        </label>
      </fieldset>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          filter.applyPriceFilter();
        }}
        className="flex min-w-0 flex-col gap-3 border-t border-divider pt-4"
      >
        <h3 className="text-sm font-medium text-on-surface">Price (PKR)</h3>
        <div className="grid grid-cols-2 gap-2">
          <label className="flex min-w-0 flex-col gap-1 text-xs text-on-surface-variant">
            Minimum
            <input
              type="number"
              min="0"
              step="1"
              value={filter.priceInput.min}
              onChange={(event) =>
                filter.updatePriceInput("min", event.target.value)
              }
              className={priceInputClass}
            />
          </label>
          <label className="flex min-w-0 flex-col gap-1 text-xs text-on-surface-variant">
            Maximum
            <input
              type="number"
              min="0"
              step="1"
              value={filter.priceInput.max}
              onChange={(event) =>
                filter.updatePriceInput("max", event.target.value)
              }
              className={priceInputClass}
            />
          </label>
        </div>
        {filter.priceError && (
          <p role="alert" className="text-sm text-error">
            {filter.priceError}
          </p>
        )}
        <button
          type="submit"
          className="min-h-10 rounded-sm bg-primary px-3 text-sm font-medium text-on-primary hover:opacity-90"
        >
          Apply price
        </button>
      </form>

      {filter.activeFilterCount > 0 && (
        <button
          type="button"
          onClick={filter.resetFilters}
          className="min-h-10 self-start text-sm font-medium text-on-surface underline"
        >
          Reset all filters
        </button>
      )}
    </aside>
  );
}
