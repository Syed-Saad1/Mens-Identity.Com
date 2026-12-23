export const formatPrice = (amount) =>
  Number.isFinite(amount)
    ? `Rs. ${amount.toLocaleString("en-PK")}`
    : "Unavailable";

export const formatDate = (date) =>
  new Intl.DateTimeFormat("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Karachi",
  }).format(new Date(date));
export const formatAddress = (address) => {
  if (!address) return "No default address";

  return (
    [
      address.addressLine,
      address.landmark,
      address.city,
      address.province,
      address.postalCode,
      address.country,
    ]
      .filter(Boolean)
      .join(", ") || "Address unavailable"
  );
};
