export function getDevelopmentOrigins(value, environment) {
  if (environment !== "development" || !value?.trim()) return [];
  return [
    ...new Set(
      value.split(",").map((entry) => {
        const origin = entry.trim();
        const url = new URL(origin);
        if (
          !["http:", "https:"].includes(url.protocol) ||
          url.origin !== origin ||
          url.username ||
          url.password
        ) {
          throw new Error(
            "DEV_ALLOWED_ORIGINS must contain complete origins without paths or credentials",
          );
        }
        return origin;
      }),
    ),
  ];
}
