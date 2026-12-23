import {
  PRODUCT_PAGE_SIZE,
  DEFAULT_PRODUCT_FILTERS,
  PRODUCT_SORT_OPTIONS,
} from "@/constants/storefront.constants";

export function buildProductQueryParams(filters) {
  return {
    page: filters.page,

    limit: PRODUCT_PAGE_SIZE,

    search: filters.search.trim() || undefined,

    categories:
      filters.categories.length > 0
        ? [...filters.categories].sort().join(",")
        : undefined,

    minPrice: filters.minPrice !== "" ? Number(filters.minPrice) : undefined,

    maxPrice: filters.maxPrice !== "" ? Number(filters.maxPrice) : undefined,

    inStock: filters.inStock ? "true" : undefined,

    discounted: filters.discounted ? "true" : undefined,

    sort: filters.sort,
  };
}

export function validatePriceRange(min, max) {
  const isValidPrice = (value) =>
    value === "" ||
    (/^\d+$/.test(String(value)) &&
      Number.isSafeInteger(Number(value)) &&
      Number(value) >= 0);

  if (!isValidPrice(min)) {
    return "Enter a valid minimum price";
  }

  if (!isValidPrice(max)) {
    return "Enter a valid maximum price";
  }

  if (min !== "" && max !== "" && Number(min) > Number(max)) {
    return "Maximum price must be greater than or equal to minimum price";
  }

  return null;
}

export function getActiveProductFilters(filters, categories = []) {
  const activeFilters = [];

  filters.categories.forEach((slug) => {
    const category = categories.find((item) => item.slug === slug);

    activeFilters.push({
      id: `category-${slug}`,
      type: "category",
      value: slug,
      label: category?.name ?? slug,
    });
  });

  if (filters.minPrice !== "" || filters.maxPrice !== "") {
    const min = filters.minPrice;
    const max = filters.maxPrice;

    let label;

    if (min !== "" && max !== "") {
      label = `Rs. ${Number(min).toLocaleString("en-PK")} – ${Number(max).toLocaleString("en-PK")}`;
    } else if (min !== "") {
      label = `From Rs. ${Number(min).toLocaleString("en-PK")}`;
    } else {
      label = `Up to Rs. ${Number(max).toLocaleString("en-PK")}`;
    }

    activeFilters.push({
      id: "price",
      type: "price",
      label,
    });
  }

  if (filters.inStock) {
    activeFilters.push({
      id: "inStock",
      type: "inStock",
      label: "In Stock Only",
    });
  }

  if (filters.discounted) {
    activeFilters.push({
      id: "discounted",
      type: "discounted",
      label: "Discounted Items",
    });
  }

  return activeFilters;
}

export function getInitialProductFilters(searchParams = {}) {
  function getString(value) {
    return typeof value === "string" ? value : "";
  }

  const categoryValues = [searchParams.category, searchParams.categories]
    .flat()
    .filter((value) => typeof value === "string")
    .flatMap((value) => value.split(","))
    .map((value) => value.trim())
    .filter(Boolean);

  const categories = [...new Set(categoryValues)].sort();

  const requestedSort = getString(searchParams.sort);

  const validSort = PRODUCT_SORT_OPTIONS.some(
    (option) => option.value === requestedSort,
  );

  return {
    ...DEFAULT_PRODUCT_FILTERS,

    search: getString(searchParams.search).trim(),

    categories,

    discounted: searchParams.discounted === "true",

    sort: validSort ? requestedSort : DEFAULT_PRODUCT_FILTERS.sort,

    page: 1,
  };
}
