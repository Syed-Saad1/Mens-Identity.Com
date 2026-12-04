export const queryKeys = {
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
    detail: (id) => ["orders", "detail", id],
  },
};
