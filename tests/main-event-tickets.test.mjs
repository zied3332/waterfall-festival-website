import test from "node:test";
import assert from "node:assert/strict";
import { eventPurchaseUrl, mainEventTickets, ticketDestinations } from "../src/components/events/mainEventTickets.ts";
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

test("MANUAL keeps eligible checkout at kickoff until the backend changes the pin", () => {
  const manual = { mode: "MANUAL", event, switchAt: null };
  assert.equal(mainEventTickets(manual, now).purchase, purchase);
  const started = mainEventTickets(manual, now + 60000);
  assert.equal(started.mode, "MANUAL");
  assert.equal(started.event, event);
  assert.equal(started.purchase, purchase);
  assert.equal(ticketDestinations(started, true, true).ticketsUrl, purchase);
  assert.equal(mainEventTickets({ ...manual, event: null }, now), null);
});

test("published manual pin from the December 2026 response keeps checkout after Bangkok midnight", () => {
  // Public response fields from the failure, with an inert checkout host for tests.
  const captured = {
    mode: "MANUAL",
    switchAt: null,
    event: {
      id: 25,
      title: "Waterfall Festival \u2013 Mark Bale",
      date: "2026-12-22T14:00:00.000Z",
      status: "PUBLISHED",
      ticketPurchaseUrl: "https://checkout.example.invalid/e/181582",
      remainingTickets: null,
    },
  };
  const observedAt = Date.parse("2026-12-22T23:22:14.424Z");
  const selected = mainEventTickets(captured, observedAt);
  const links = ticketDestinations(selected, true, true);
  assert.equal(links.checkout, captured.event.ticketPurchaseUrl);
  assert.equal(links.ticketsUrl, captured.event.ticketPurchaseUrl);
  assert.equal(selected.event.id, 25);
  assert.equal(selected.started, true);

  for (const change of [
    { remainingTickets: 0 }, { ticketPurchaseUrl: null }, { ticketPurchaseUrl: "javascript:void(0)" },
    { status: "CANCELLED" }, { status: "COMPLETED" }, { status: "DRAFT" },
  ]) {
    const restricted = mainEventTickets({ ...captured, event: { ...captured.event, ...change } }, observedAt);
    assert.equal(ticketDestinations(restricted, true, true).checkout, undefined);
  }
  assert.equal(ticketDestinations(selected, false, true).checkout, undefined);
  assert.equal(mainEventTickets({ ...captured, mode: "AUTO" }, observedAt), null);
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

test("A and B follow backend changes while an explicitly selected C keeps its own checkout", () => {
  const fixture = id => ({ ...event, id, ticketPurchaseUrl: "https://checkout.example.org/" + id });
  const c = fixture(3);
  for (const id of [1, 2]) {
    const selected = fixture(id);
    const result = mainEventTickets({ mode: "MANUAL", event: selected, switchAt: null }, now);
    const links = ticketDestinations(result, true, true);
    assert.equal(links.checkout, selected.ticketPurchaseUrl);
    assert.equal(links.ticketsUrl, links.checkout);
    assert.equal(eventPurchaseUrl(c), c.ticketPurchaseUrl);
    assert.equal(ticketDestinations(result, false, true).checkout, undefined);
  }
});

test("unavailable checkout never returns the catalogue or a self redirect", () => {
  for (const ticketsEnabled of [true, false]) {
    for (const eventsEnabled of [true, false]) {
      const links = ticketDestinations(null, ticketsEnabled, eventsEnabled);
      assert.equal(links.checkout, undefined);
      assert.equal(links.ticketsUrl, eventsEnabled ? "/events" : "/contact");
    }
  }
  for (const ticketPurchaseUrl of ["/tickets", "https://festival.example/tickets?eventId=1", "https://festival.example/TICKETS/#vip"]) {
    assert.equal(eventPurchaseUrl({ ...event, ticketPurchaseUrl }, "https://festival.example"), undefined);
  }
  assert.equal(eventPurchaseUrl({ ...event, remainingTickets: 0 }), undefined);
  assert.equal(eventPurchaseUrl({ ...event, status: "CANCELLED" }), undefined);
});
