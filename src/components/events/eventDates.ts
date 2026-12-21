export const venueTimeZone = "Asia/Bangkok";

const shortDate = new Intl.DateTimeFormat("en-US", {
  timeZone: venueTimeZone,
  day: "numeric",
  month: "short",
  year: "numeric",
});

const fullDate = new Intl.DateTimeFormat("en-US", {
  timeZone: venueTimeZone,
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const time = new Intl.DateTimeFormat("en-US", {
  timeZone: venueTimeZone,
  hour: "numeric",
  minute: "2-digit",
});

export function formatEventDate(date: string, short = false) {
  const instant = Date.parse(date);
  return Number.isFinite(instant)
    ? (short ? shortDate : fullDate).format(instant)
    : "Date to be announced";
}

export function formatEventTime(date: string) {
  const instant = Date.parse(date);
  return Number.isFinite(instant) ? time.format(instant) : "Time to be announced";
}

const weekday = new Intl.DateTimeFormat("en-US", {
  timeZone: venueTimeZone,
  weekday: "long",
});

export function formatEventWeekday(date: string) {
  return weekday.format(Date.parse(date));
}
