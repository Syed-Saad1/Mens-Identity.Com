export const queryKeys = {
  addresses: {
    all: ["addresses"],

    lists: (userId) => ["addresses", userId, "list"],

    detail: (userId, id) => ["addresses", userId, "detail", id],
  },
  checkout: {
    all: ["checkout"],

    user: (userId) => ["checkout", userId],
  },
  orders: {
    all: ["orders"],

    user: (userId) => ["orders", userId],

    lists: (userId) => ["orders", userId, "list"],

    list: (userId, params = {}) => ["orders", userId, "list", params],

    detail: (userId, id) => ["orders", userId, "detail", id],

    tracking: (userId, id) => ["orders", userId, "tracking", id],
  },
  health: ["health"],
  products: {
    all: ["products"],
    list: (filters) => ["products", "list", filters],
    detail: (id) => ["products", "detail", id],
  },
  categories: {
    all: ["categories"],
  },
  orders: {
    all: ["orders"],

    user: (userId) => ["orders", userId],

    lists: (userId) => ["orders", userId, "list"],

    list: (userId, params = {}) => ["orders", userId, "list", params],

    detail: (userId, id) => ["orders", userId, "detail", id],

    tracking: (userId, id) => ["orders", userId, "tracking", id],
  },
  auth: {
    me: ["auth", "me"],
  },
  customer: {
    profile: (userId) => ["customer", userId, "profile"],

    orders: (userId) => ["customer", userId, "orders"],

    addresses: (userId) => ["customer", userId, "addresses"],

    cart: (userId) => ["customer", userId, "cart"],
  },
  categories: {
    all: ["categories"],

    admin: ["categories", "admin"],

    lists: ["categories", "admin", "list"],

    list: (filters) => ["categories", "admin", "list", filters],

    details: ["categories", "admin", "detail"],

    detail: (id) => ["categories", "admin", "detail", id],

    public: ["categories", "public"],
  },
  products: {
    all: ["admin", "products"],

    lists: () => ["admin", "products", "list"],

    list: (params) => ["admin", "products", "list", params],

    detail: (id) => ["admin", "products", "detail", id],

    variants: (productId) => [
      "admin",
      "products",
      "detail",
      productId,
      "variants",
    ],

    variant: (productId, variantId) => [
      "admin",
      "products",
      "detail",
      productId,
      "variants",
      variantId,
    ],
  },
  storefront: {
    all: ["storefront"],

    categories: () => ["storefront", "categories"],

    products: () => ["storefront", "products"],

    productList: (params) => ["storefront", "products", "list", params],

    bestSellers: () => ["storefront", "products", "best-sellers"],

    productDetail: (slug) => ["storefront", "products", "detail", slug],
  },
  cart: {
    all: ["cart"],

    detail: (userId) => ["cart", "detail", userId],
  },
  adminPayments: {
    all: ["admin-payments"],

    lists: (adminId) => ["admin-payments", adminId, "list"],

    list: (adminId, params) => ["admin-payments", adminId, "list", params],

    detail: (adminId, id) => ["admin-payments", adminId, "detail", id],
  },
  adminOrders: {
    all: ["admin-orders"],

    lists: (adminId) => ["admin-orders", adminId, "list"],

    list: (adminId, params) => ["admin-orders", adminId, "list", params],

    detail: (adminId, orderId) => ["admin-orders", adminId, "detail", orderId],
  },
  adminCustomers: {
    all: ["admin-customers"],

    lists: (adminId) => ["admin-customers", adminId, "list"],

    list: (adminId, params) => ["admin-customers", adminId, "list", params],

    detail: (adminId, customerId) => [
      "admin-customers",
      adminId,
      "detail",
      customerId,
    ],

    orders: (adminId, customerId, params) => [
      "admin-customers",
      adminId,
      "orders",
      customerId,
      params,
    ],
  },
  adminAnalytics: {
    all: ["admin-analytics"],

    dashboard: (adminId, params = {}) => [
      "admin-analytics",
      adminId,
      "dashboard",
      params,
    ],

    sales: (adminId, params = {}) => [
      "admin-analytics",
      adminId,
      "sales",
      params,
    ],
  },
};
