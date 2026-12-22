import type { HomepageEventResponse } from "../../services/events.service";

function purchaseLink(value: string | null) {
  if (!value) return;
  try {
    const url = new URL(value);
    if (["https:", "http:"].includes(url.protocol) && !url.username && !url.password) {
      return url.href;
    }
  } catch {
    // Invalid provider links fall back to ticket discovery.
  }
}

// Only the server selects the event. An AUTO selection may remain active
// after kickoff. Without a switch deadline we cannot infer an end time.
export function mainEventTickets({ event, switchAt }: HomepageEventResponse, now: number) {
  if (!event || event.status !== "PUBLISHED") return null;
  const start = Date.parse(event.date);
  const expiresAt = switchAt == null ? start : Date.parse(switchAt);
  if (!Number.isFinite(start) || !Number.isFinite(expiresAt) || expiresAt <= now) return null;

  const soldOut = event.remainingTickets != null && event.remainingTickets <= 0;
  return {
    date: event.date,
    expiresAt,
    purchase: soldOut ? undefined : purchaseLink(event.ticketPurchaseUrl),
  };
}
