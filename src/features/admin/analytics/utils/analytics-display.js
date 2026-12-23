export const formatPrice = (amount) =>
  Number.isFinite(amount)
    ? `Rs. ${amount.toLocaleString("en-PK")}`
    : "Unavailable";

export const formatNumber = (value) =>
  Number.isFinite(value) ? value.toLocaleString("en-PK") : "—";

export const formatShortDate = (date) =>
  new Intl.DateTimeFormat("en-PK", {
    day: "2-digit",
    month: "short",
    timeZone: "Asia/Karachi",
  }).format(new Date(`${date}T00:00:00+05:00`));

export const formatWeekday = (date) =>
  new Intl.DateTimeFormat("en-PK", {
    weekday: "short",
    timeZone: "Asia/Karachi",
  }).format(new Date(`${date}T00:00:00+05:00`));

export const formatPeriod = (period) =>
  `${formatShortDate(period.startDate)} – ${formatShortDate(period.endDate)}`;
export const getCurrentPakistanMonth = () => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    year: "numeric",
    month: "2-digit",
    timeZone: "Asia/Karachi",
  }).formatToParts(new Date());

  const year = parts.find((part) => part.type === "year").value;

  const month = parts.find((part) => part.type === "month").value;

  return `${year}-${month}`;
};
