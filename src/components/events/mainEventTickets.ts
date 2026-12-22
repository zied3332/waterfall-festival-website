import type { HomepageEventResponse } from "../../services/events.service";

function purchaseLink(value: string | null) {
  if (typeof value !== "string") return;
  const candidate = value.trim();
  if (!candidate || !/^https?:\/\/[^/\s?#]/i.test(candidate) || /[\s\\]/.test(candidate)) return;
  try {
    const url = new URL(candidate);
    if (["https:", "http:"].includes(url.protocol) && !url.username && !url.password) {
      return url.href;
    }
  } catch {
    // Invalid provider links fall back to ticket discovery.
  }
}

// The server owns selection. A manual pin has no implicit end time, but
// a past start alone cannot establish that checkout remains open.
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

  const soldOut = event.remainingTickets != null && event.remainingTickets <= 0;
  return {
    mode,
    event,
    date: event.date,
    switchAt,
    started,
    // Re-evaluate presentation at kickoff as well as at the AUTO switch.
    nextCheckAt,
    purchase: soldOut || (manual && started) ? undefined : purchaseLink(event.ticketPurchaseUrl),
  };
}

export function ticketDestinations(
  selection: ReturnType<typeof mainEventTickets>,
  ticketsEnabled: boolean,
  eventsEnabled: boolean,
) {
  const discovery = ticketsEnabled ? "/tickets" : eventsEnabled ? "/events" : "/";
  const id = selection?.event.id;
  const packageDiscovery = ticketsEnabled && id && Number.isSafeInteger(id) && id > 0
    ? `/tickets?eventId=${id}`
    : discovery;

  return {
    discovery,
    packageDiscovery,
    ticketsUrl: (ticketsEnabled && selection?.purchase) || discovery,
  };
}
