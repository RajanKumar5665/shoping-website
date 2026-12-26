export const stages = [
  ["pending", "Placed"], ["confirmed", "Confirmed"], ["inProcess", "Processing"],
  ["inShipping", "Shipped"], ["delivered", "Delivered"],
];
export const statuses = [...stages, ["rejected", "Rejected"]];
export const statusLabel = value => statuses.find(([id]) => id === value)?.[1] || value || "Unknown";
export const money = value => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", minimumFractionDigits: 0, maximumFractionDigits: 2,
}).format(Number(value) || 0);
export function orderDate(value) {
  const date = new Date(value);
  return value && !isNaN(date) ? date.toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric",
  }) : "Date unavailable";
}
