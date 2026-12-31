export const PRODUCT_PAGE_SIZE = 6;

export const PRODUCT_SEARCH_DELAY = 400;

export const STOREFRONT_NAVIGATION = [
  {
    label: "Shop All",
    href: "/products",
  },
  {
    label: "Categories",
    href: "/#categories",
  },
  {
    label: "New Arrivals",
    href: "/#new-arrivals",
  },
  {
    label: "Sale",
    href: "/#discounted",
  },
  {
    label: "About",
    href: "/about",
  },
  {
    label: "Contact",
    href: "/contact",
  },
];

export const STOREFRONT_FOOTER_SHOP = [
  {
    label: "Shop All",
    href: "/products",
  },
  {
    label: "New Arrivals",
    href: "/products?sort=newest",
  },
  {
    label: "Sale",
    href: "/products?discounted=true&sort=discount",
  },
];

export const STOREFRONT_FOOTER_CUSTOMER_CARE = [
  {
    label: "Track Your Order",
    href: "/orders",
  },
  {
    label: "Frequently Asked Questions",
    href: "/contact#faq",
  },
  {
    label: "Shipping & Delivery (Rs. 360)",
    href: "/contact#shipping",
  },
  {
    label: "Return & Refund Policy",
    href: "/contact#returns",
  },
];

export const STOREFRONT_FOOTER_LEGAL = [
  {
    label: "Privacy Policy",
    href: "/contact#privacy",
  },
  {
    label: "Terms",
    href: "/contact#terms",
  },
];

export const STOREFRONT_PAYMENT_METHODS = [
  "Cash on Delivery",
  "Stripe Card Payment",
];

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
