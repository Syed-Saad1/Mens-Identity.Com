import { formatPrice, getVariantPrice } from "../utils/storefront.utils";

const colorValues = {
  black: "#171717", white: "#ffffff", blue: "#2563eb", navy: "#172554",
  red: "#dc2626", green: "#15803d", gray: "#9ca3af", grey: "#9ca3af",
  brown: "#785238", beige: "#d8c6a8", cream: "#fff3d6", olive: "#65733d",
  pink: "#ec84a6", purple: "#8055a2", yellow: "#eab308", orange: "#ea580c",
};

function getSwatch(color) {
  const value = color?.trim().toLowerCase();
  return colorValues[value] ?? (/^#[0-9a-f]{3}([0-9a-f]{3})?$/.test(value ?? "") ? value : null);
}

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
    const matches = variants.filter((variant) => (variant.color ?? null) === color);
    const nextVariant =
      matches.find((variant) => variant.size === selectedVariant.size && variant.stock > 0) ??
      matches.find((variant) => variant.stock > 0) ??
      matches[0];
    if (nextVariant) onSelect(nextVariant.id);
  }

  return (
    <>
      {colors.some(Boolean) && (
        <fieldset className="min-w-0">
          <legend className="mb-2 text-xs font-medium uppercase tracking-wide text-on-surface-variant">
            Available colors
          </legend>
          <div className="flex flex-wrap gap-2">
            {colors.map((color) => {
              const swatch = getSwatch(color);
              const selected = selectedColor === color;
              return (
                <button
                  key={color ?? "default"}
                  type="button"
                  disabled={disabled}
                  aria-label={color ?? "Default color"}
                  aria-pressed={selected}
                  title={color ?? "Default color"}
                  onClick={() => selectColor(color)}
                  className={`inline-flex min-h-8 min-w-8 items-center justify-center rounded-full border p-1 text-xs text-on-surface disabled:opacity-50 ${selected ? "border-primary" : "border-transparent hover:border-outline"}`}
                >
                  {swatch ? (
                    <span className="size-6 rounded-full border border-outline-variant" style={{ backgroundColor: swatch }} />
                  ) : <span className="px-1">{color ?? "Default"}</span>}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {(matchingVariants.length > 1 || matchingVariants[0]?.size) && (
        <fieldset className="min-w-0">
          <legend className="mb-2 text-xs font-medium uppercase tracking-wide text-on-surface-variant">
            {matchingVariants.some((variant) => variant.size) ? "Select size" : "Select variant"}
          </legend>
          <div className="flex flex-wrap gap-2">
            {matchingVariants.map((variant) => (
              <button
                key={variant.id}
                type="button"
                disabled={disabled}
                aria-pressed={selectedVariant.id === variant.id}
                aria-label={`${variant.size || variant.name || "Variant"}, ${formatPrice(getVariantPrice(variant))}${variant.stock <= 0 ? ", out of stock" : ""}`}
                onClick={() => onSelect(variant.id)}
                className={`inline-flex min-h-10 min-w-10 items-center justify-center rounded-sm border px-2 text-xs font-medium disabled:opacity-50 ${selectedVariant.id === variant.id ? "border-primary text-on-surface" : "border-outline-variant text-on-surface-variant hover:border-outline"}`}
              >
                {variant.size || variant.name || "Variant"}
                {variant.stock <= 0 && <span className="sr-only">, out of stock</span>}
              </button>
            ))}
          </div>
        </fieldset>
      )}
    </>
  );
}
