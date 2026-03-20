type MarketStatus = "open" | "pre-market" | "after-hours" | "closed";

// Major US market holidays (month-day). Doesn't cover movable holidays
// like Good Friday — good enough for cache TTL decisions.
const FIXED_HOLIDAYS = [
  "01-01", // New Year's Day
  "07-04", // Independence Day
  "12-25", // Christmas
];

function getETTime(): Date {
  return new Date(
    new Date().toLocaleString("en-US", { timeZone: "America/New_York" })
  );
}

export function isMarketOpen(): boolean {
  const et = getETTime();
  const day = et.getDay();
  const hours = et.getHours();
  const minutes = et.getMinutes();
  const timeInMinutes = hours * 60 + minutes;

  // Weekend
  if (day === 0 || day === 6) return false;

  // Check fixed holidays
  const monthDay = `${String(et.getMonth() + 1).padStart(2, "0")}-${String(et.getDate()).padStart(2, "0")}`;
  if (FIXED_HOLIDAYS.includes(monthDay)) return false;

  // Market hours: 9:30 AM - 4:00 PM ET
  const marketOpen = 9 * 60 + 30; // 570
  const marketClose = 16 * 60; // 960

  return timeInMinutes >= marketOpen && timeInMinutes < marketClose;
}

export function getMarketStatus(): MarketStatus {
  const et = getETTime();
  const day = et.getDay();
  const hours = et.getHours();
  const minutes = et.getMinutes();
  const timeInMinutes = hours * 60 + minutes;

  // Weekend
  if (day === 0 || day === 6) return "closed";

  const monthDay = `${String(et.getMonth() + 1).padStart(2, "0")}-${String(et.getDate()).padStart(2, "0")}`;
  if (FIXED_HOLIDAYS.includes(monthDay)) return "closed";

  const preMarketOpen = 4 * 60; // 4:00 AM
  const marketOpen = 9 * 60 + 30; // 9:30 AM
  const marketClose = 16 * 60; // 4:00 PM
  const afterHoursClose = 20 * 60; // 8:00 PM

  if (timeInMinutes >= preMarketOpen && timeInMinutes < marketOpen) {
    return "pre-market";
  }
  if (timeInMinutes >= marketOpen && timeInMinutes < marketClose) {
    return "open";
  }
  if (timeInMinutes >= marketClose && timeInMinutes < afterHoursClose) {
    return "after-hours";
  }
  return "closed";
}

/** Returns TTL in ms based on market hours */
export function getQuoteCacheTTL(): number {
  return isMarketOpen()
    ? 15 * 60 * 1000 // 15 minutes during market hours
    : 24 * 60 * 60 * 1000; // 24 hours outside
}
