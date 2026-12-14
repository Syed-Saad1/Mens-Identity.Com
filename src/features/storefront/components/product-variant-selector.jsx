import { formatPrice, getVariantPrice } from "../utils/storefront.utils";

export default function ProductVariantSelector({
  variants = [],
  selectedVariant,
  onSelect,
  disabled = false,
}) {
  if (!selectedVariant) return null;

  const colors = [...new Set(variants.map((variant) => variant.color ?? null))];

  const selectedColor = selectedVariant.color ?? null;

  const matchingVariants = variants.filter(
    (variant) => (variant.color ?? null) === selectedColor,
  );

  function selectColor(color) {
    const matches = variants.filter(
      (variant) => (variant.color ?? null) === color,
    );

    const nextVariant =
      matches.find(
        (variant) => variant.size === selectedVariant.size && variant.stock > 0,
      ) ??
      matches.find((variant) => variant.stock > 0) ??
      matches[0];

    if (nextVariant) {
      onSelect(nextVariant.id);
    }
  }

  return (
    <>
      {                     }
      {colors.some(Boolean) && (
        <div className="flex flex-col gap-xs border-t border-outline-variant pt-md lg:gap-sm lg:border-0 lg:pt-0">
          <span className="font-label text-label-md text-on-surface">
            Color:{" "}
            <span className="text-on-surface-variant">
              {selectedColor ?? "Default"}
            </span>
          </span>

          <div className="flex flex-wrap gap-xs lg:gap-sm">
            {colors.map((color) => {
              const isSelected = selectedColor === color;

              return (
                <button
                  key={color ?? "default"}
                  type="button"
                  disabled={disabled}
                  aria-pressed={isSelected}
                  onClick={() => selectColor(color)}
                  className={`inline-flex min-h-9 items-center gap-xs rounded bg-surface px-md py-xs font-label text-label-sm text-on-surface lg:min-h-10 lg:py-sm lg:text-label-md ${
                    isSelected
                      ? "border-2 border-primary"
                      : "border border-outline-variant hover:border-primary"
                  }`}
                >
                  {color ?? "Default"}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {                              }
      {matchingVariants.length > 1 && (
        <div className="flex flex-col gap-sm">
          <span className="font-label text-label-md text-on-surface">
            {matchingVariants.some((variant) => variant.size)
              ? "Size / Variant"
              : "Package Variant"}
          </span>

          <div className="grid grid-cols-2 gap-sm">
            {matchingVariants.map((variant) => (
              <button
                key={variant.id}
                type="button"
                disabled={disabled}
                aria-pressed={selectedVariant.id === variant.id}
                onClick={() => onSelect(variant.id)}
                className={`flex min-h-11 flex-col rounded bg-surface px-md py-sm text-left ${
                  selectedVariant.id === variant.id
                    ? "border-2 border-primary"
                    : "border border-outline-variant hover:border-primary"
                }`}
              >
                <span className="font-label text-label-md text-on-surface">
                  {variant.size || variant.name}
                </span>

                <span className="text-body-sm text-on-surface-variant tabular-nums">
                  {formatPrice(getVariantPrice(variant))}
                </span>

                {variant.stock <= 0 && (
                  <span className="text-body-sm text-error">Out of Stock</span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
