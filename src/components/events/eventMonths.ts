import type { Event } from "../../types/event";
import { venueTimeZone } from "./eventDates.ts";

const heading = new Intl.DateTimeFormat("en-US", {
  timeZone: venueTimeZone, month: "long", year: "numeric",
});
const label = new Intl.DateTimeFormat("en-US", {
  timeZone: venueTimeZone, month: "short", year: "2-digit",
});

export type EventMonth = {
  title: string;
  label: string;
  events: Event[];
};

export function groupUpcomingEvents(events: Event[], now = Date.now()) {
  const upcoming = events
    .filter(event => event.status === "PUBLISHED" && typeof event.date === "string")
    .map(event => ({ event, start: Date.parse(event.date) }))
    .filter(({ start }) => start >= now)
    .sort((a, b) => a.start - b.start);

  // The full Bangkok month and year identify a group. Keep chronological
  // insertion order instead of sorting the short labels alphabetically.
  const groups = new Map<string, EventMonth>();
  for (const { event, start } of upcoming) {
    const title = heading.format(start);
    const group = groups.get(title);
    if (group) group.events.push(event);
    else groups.set(title, { title, label: label.format(start), events: [event] });
  }
  return [...groups.values()];
}
