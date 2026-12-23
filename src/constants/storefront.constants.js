export const PRODUCT_PAGE_SIZE = 6;
export const STOREFRONT_FOOTER_MOBILE = [
  {
    label: "Track Order",
    href: "/orders",
  },
  {
    label: "FAQs",
    href: "/contact#faq",
  },
  {
    label: "Shipping Policy",
    href: "/contact#shipping",
  },
  {
    label: "Returns",
    href: "/contact#returns",
  },
];
export const PRODUCT_SEARCH_DELAY = 400;
export const STOREFRONT_NAVIGATION = [
  {
    label: "Shop All",
    href: "/products",
  },
  {
    label: "Electronics",
    href: "/#categories",
  },
  {
    label: "Home & Kitchen",
    href: "/#categories",
  },
  {
    label: "Deals",
    href: "/#discounted",
  },
  {
    label: "About",
    href: "/about",
  },
];
export const STOREFRONT_FOOTER_SHOP = [
  {
    label: "Audio & Earbuds",
    href: "/products?search=earbuds",
  },
  {
    label: "Power & Charging",
    href: "/products?search=charger",
  },
  {
    label: "Home & Kitchen",
    href: "/#categories",
  },
  {
    label: "Discounted Picks",
    href: "/#discounted",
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
