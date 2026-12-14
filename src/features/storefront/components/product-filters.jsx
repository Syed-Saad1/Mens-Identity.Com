export default function ProductFilters({
  categories = [],
  filter,
  isLoading,
  isError,
  onRetry,
}) {
  const checkboxClass =
    "h-4 w-4 rounded-sm border-outline accent-primary focus:ring-primary";

  const priceInputClass =
    "w-full min-h-[36px] rounded border border-outline-variant bg-surface px-sm py-xs text-body-md text-on-surface tabular-nums focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary";

  return (
    <aside
      aria-label="Product filters"
      className="flex flex-col gap-lg rounded-md border border-outline-variant bg-surface p-lg"
    >
      <div className="flex items-center justify-between border-b border-outline-variant pb-md">
        <h2 className="font-title text-title-md text-on-surface">Filters</h2>

        <button
          type="button"
          onClick={filter.resetFilters}
          className="font-label text-label-md text-on-accent-container hover:underline"
        >
          Reset all
        </button>
      </div>

      <fieldset className="flex flex-col gap-sm">
        <legend className="mb-xs font-label text-label-md text-on-surface">
          Category
        </legend>

        {isLoading && (
          <p className="text-body-sm text-on-surface-variant">
            Loading categories...
          </p>
        )}

        {isError && (
          <button
            type="button"
            onClick={onRetry}
            className="text-left text-body-sm text-on-accent-container"
          >
            Unable to load categories. Retry
          </button>
        )}

        {categories.map((category) => {
          const checked = filter.filters.categories.includes(category.slug);

          return (
            <label
              key={category.id}
              className="flex cursor-pointer items-center justify-between gap-sm"
            >
              <span className="flex items-center gap-sm">
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={!checked && filter.filters.categories.length >= 20}
                  onChange={() => filter.toggleCategory(category.slug)}
                  className={checkboxClass}
                />

                <span className="text-body-md text-on-surface">
                  {category.name}
                </span>
              </span>

              <span className="text-body-sm text-on-surface-variant tabular-nums">
                {category.productCount ?? 0}
              </span>
            </label>
          );
        })}
      </fieldset>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          filter.applyPriceFilter();
        }}
        className="flex flex-col gap-sm border-t border-outline-variant pt-lg"
      >
        <h3 className="font-label text-label-md text-on-surface">
          Price Range (PKR)
        </h3>

        <div className="grid grid-cols-2 gap-sm">
          <label className="flex min-w-0 flex-col gap-xs">
            <span className="text-body-sm text-on-surface-variant">
              Min (Rs.)
            </span>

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

          <label className="flex min-w-0 flex-col gap-xs">
            <span className="text-body-sm text-on-surface-variant">
              Max (Rs.)
            </span>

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
          <p role="alert" className="text-body-sm text-red-700">
            {filter.priceError}
          </p>
        )}

        <button
          type="submit"
          className="mt-xs min-h-9 w-full rounded border border-outline-variant bg-surface-container-low font-label text-label-md text-on-surface transition-colors hover:bg-surface-container"
        >
          Apply Price Filter
        </button>
      </form>

      <div className="border-t border-outline-variant pt-lg">
        <fieldset className="flex flex-col gap-sm">
          <legend className="mb-xs font-label text-label-md text-on-surface">
            Availability
          </legend>

          <label className="flex cursor-pointer items-center gap-sm">
            <input
              type="checkbox"
              checked={filter.filters.inStock}
              onChange={filter.toggleInStock}
              className={checkboxClass}
            />

            <span className="text-body-md text-on-surface">In Stock Only</span>
          </label>

          <label className="flex cursor-pointer items-center gap-sm">
            <input
              type="checkbox"
              checked={filter.filters.discounted}
              onChange={filter.toggleDiscounted}
              className={checkboxClass}
            />

            <span className="text-body-md text-on-surface">
              Discounted Items
            </span>
          </label>
        </fieldset>
      </div>
    </aside>
  );
}
