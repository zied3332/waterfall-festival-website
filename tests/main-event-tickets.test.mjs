import test from "node:test";
import assert from "node:assert/strict";
import { mainEventTickets } from "../src/components/events/mainEventTickets.ts";
import { formatEventDate, formatEventWeekday } from "../src/components/events/eventDates.ts";

const now = Date.now();
const instant = offset => new Date(now + offset).toISOString();
const purchase = "https://tickets.example.org/event/selected";
const event = {
  date: instant(60000), status: "PUBLISHED", ticketPurchaseUrl: purchase, remainingTickets: null,
};

test("AUTO respects the backend switch even after the event starts", () => {
  const active = { mode: "AUTO", event: { ...event, date: instant(-1000) }, switchAt: instant(5000) };
  assert.equal(mainEventTickets(active, now).purchase, purchase);
  assert.equal(mainEventTickets(active, now + 5000), null);
  assert.equal(mainEventTickets({ ...active, switchAt: null }, now), null);
});

test("MANUAL uses only the selected event, with a safe cutoff when no switch is supplied", () => {
  const manual = { mode: "MANUAL", event, switchAt: null };
  assert.equal(mainEventTickets(manual, now).purchase, purchase);
  assert.equal(mainEventTickets(manual, now + 60000), null);
  assert.equal(mainEventTickets({ ...manual, event: null }, now), null);
});

test("unsafe or sold-out destinations preserve the eligible event date", () => {
  for (const change of [
    { remainingTickets: 0 }, { ticketPurchaseUrl: null }, { ticketPurchaseUrl: "invalid" },
    { ticketPurchaseUrl: "javascript:void(0)" }, { ticketPurchaseUrl: "https://user@tickets.example.org" },
  ]) {
    const result = mainEventTickets({ event: { ...event, ...change } }, now);
    assert.equal(result.date, event.date);
    assert.equal(result.purchase, undefined);
  }
});

test("invalid dates, missing status and nonpublic events do not offer checkout", () => {
  for (const change of [{ date: "invalid" }, ...[undefined, "DRAFT", "CANCELLED", "COMPLETED"].map(status => ({ status }))]) {
    assert.equal(mainEventTickets({ event: { ...event, ...change } }, now), null);
  }
  assert.equal(mainEventTickets({ event, switchAt: "invalid" }, now), null);
});

test("weekday and date both advance at Bangkok midnight", () => {
  const midnight = new Date(Date.UTC(new Date().getUTCFullYear(), 0, 1, 17));
  const nextDay = new Date(midnight.getTime() + 7 * 3600000);
  assert.equal(formatEventWeekday(midnight.toISOString()), nextDay.toLocaleString("en-US", { weekday: "long", timeZone: "UTC" }));
  assert.equal(formatEventDate(midnight.toISOString(), true), "Jan 2, " + nextDay.getUTCFullYear());
});
