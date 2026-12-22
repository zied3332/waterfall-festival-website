import type { HomepageEventResponse } from "../../services/events.service";

type PurchaseEvent = Pick<NonNullable<HomepageEventResponse["event"]>,
  "status" | "remainingTickets" | "ticketPurchaseUrl">;

export function eventPurchaseUrl(event: PurchaseEvent, siteOrigin = globalThis.location?.origin) {
  if (event.status !== "PUBLISHED" || (event.remainingTickets != null && event.remainingTickets <= 0)) return;
  const value = event.ticketPurchaseUrl;
  if (typeof value !== "string") return;
  const candidate = value.trim();
  if (!candidate || !/^https?:\/\/[^/\s?#]/i.test(candidate) || /[\s\\]/.test(candidate)) return;
  try {
    const url = new URL(candidate);
    if (url.origin !== siteOrigin && !url.username && !url.password) {
      return url.href;
    }
  } catch {
    // Malformed destinations cannot be used for checkout.
  }
}

// Only AUTO has a selection cutoff. Kickoff changes the date label for a
// manual pin, while its checkout remains subject to the event safeguards.
export function mainEventTickets({ event, mode, switchAt }: HomepageEventResponse, now: number) {
  if (!event || event.status !== "PUBLISHED") return null;
  const start = Date.parse(event.date);
  if (!Number.isFinite(start)) return null;

  const started = start <= now;
  const manual = mode === "MANUAL";
  let nextCheckAt = started ? Infinity : start;
  if (!manual) {
    const cutoff = switchAt == null ? start : Date.parse(switchAt);
    if (!Number.isFinite(cutoff) || cutoff <= now) return null;
    nextCheckAt = Math.min(nextCheckAt, cutoff);
  }

  return {
    mode,
    event,
    date: event.date,
    switchAt,
    started,
    // Re-evaluate presentation at kickoff as well as at the AUTO switch.
    nextCheckAt,
    purchase: eventPurchaseUrl(event),
  };
}

export function ticketDestinations(
  selection: ReturnType<typeof mainEventTickets>,
  ticketsEnabled: boolean,
  eventsEnabled: boolean,
) {
  const fallback = eventsEnabled ? "/events" : "/contact";
  const checkout = ticketsEnabled ? selection?.purchase : undefined;
  return { checkout, fallback, ticketsUrl: checkout ?? fallback };
}

// Older content can still reference the retired catalogue, including fragments.
export function isTicketCatalogue(value: string) {
  try {
    const url = new URL(value, window.location.origin);
    return url.origin === window.location.origin && /^\/tickets\/*$/i.test(url.pathname);
  } catch {
    return false;
  }
}
