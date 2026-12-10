export const uploadConfig = Object.freeze({
  maxImageSize: 2 * 1024 * 1024,

  allowedImageTypes: ["image/jpeg", "image/png", "image/webp"],

  allowedImageFormats: ["jpg", "jpeg", "png", "webp"],

  folders: {
    categories: "product/categories",
    products: "product/products",
  },
});
