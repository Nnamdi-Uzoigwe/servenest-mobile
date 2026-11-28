// Nigeria is UTC+1 all year, with no daylight saving.
// Dates are plain YYYY-MM-DD text, exactly like the API, so the phone's time zone never matters.
const OFFSET_MS = 60 * 60 * 1000;

export const pad = (n: number) => String(n).padStart(2, "0");

// The current date, and the hour of the day with decimals, in Nigeria
export function lagosNow() {
  const d = new Date(Date.now() + OFFSET_MS);
  return {
    date: d.toISOString().slice(0, 10),
    hour: d.getUTCHours() + d.getUTCMinutes() / 60,
  };
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function parts(date: string) {
  const d = new Date(`${date}T00:00:00Z`);
  return {
    weekday: d.getUTCDay(),
    day: d.getUTCDate(),
    month: d.getUTCMonth(),
    year: d.getUTCFullYear(),
  };
}

// "Tue, 3 Dec"
export function formatDate(date: string): string {
  const p = parts(date);
  return `${WEEKDAYS[p.weekday].slice(0, 3)}, ${p.day} ${MONTH_NAMES[p.month].slice(0, 3)}`;
}

// "Tuesday, 3 December 2026"
export function formatDateLong(date: string): string {
  const p = parts(date);
  return `${WEEKDAYS[p.weekday]}, ${p.day} ${MONTH_NAMES[p.month]} ${p.year}`;
}
