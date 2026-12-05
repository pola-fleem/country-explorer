const full = new Intl.NumberFormat("en-US");
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

export const fmtNumber = (value) => (value == null ? "–" : full.format(Math.round(value)));
export const fmtCompact = (value) => (value == null ? "–" : compact.format(value));
export const density = (country) => (country.population != null && country.area > 0 ? country.population / country.area : null);

export const norm = (value) =>
  (value || "").normalize("NFD").replace(/[\u0300-\u036f\u064B-\u065F]/g, "").toLowerCase().trim();

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export function placeTime(utcOffsetSeconds) {
  const localDate = new Date(Date.now() + utcOffsetSeconds * 1000);
  const hour = localDate.getUTCHours();
  return `${DAYS[localDate.getUTCDay()]} ${hour % 12 || 12}:${String(localDate.getUTCMinutes()).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;
}
export const weekdayShort = (isoDate) => DAYS[new Date(`${isoDate}T00:00`).getDay()].slice(0, 3);
