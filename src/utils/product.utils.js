export const generateSlug = (name) => {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s-]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

export const generateOptionKey = (color, size) => {
  return JSON.stringify([
    color?.trim().toLowerCase() || null,
    size?.trim().toLowerCase() || null,
  ]);
};
