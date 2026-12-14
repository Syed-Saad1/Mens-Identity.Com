export const PRODUCT_PAGE_SIZE = 6;

export const PRODUCT_SEARCH_DELAY = 400;

export const PRODUCT_SORT_OPTIONS = [
  {
    label: "Featured",
    value: "featured",
  },
  {
    label: "Price: Low to High",
    value: "price-asc",
  },
  {
    label: "Price: High to Low",
    value: "price-desc",
  },
  {
    label: "Discounted First",
    value: "discount",
  },
  {
    label: "Newest Arrivals",
    value: "newest",
  },
];

export const DEFAULT_PRODUCT_FILTERS = {
  search: "",
  categories: [],
  minPrice: "",
  maxPrice: "",
  inStock: false,
  discounted: false,
  sort: "featured",
  page: 1,
};
