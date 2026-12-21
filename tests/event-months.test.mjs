import test from "node:test";
import assert from "node:assert/strict";
import { groupUpcomingEvents } from "../src/components/events/eventMonths.ts";

const now = Date.parse("2034-12-01T00:00:00Z");
const event = (date, status = "PUBLISHED") => ({ date, status });

test("Bangkok midnight splits years and preserves instant order within each month", () => {
  const later = event("2036-01-01T00:00:00+07:00");
  const midnight = event("2034-12-31T17:00:00Z");
  const before = event("2034-12-31T16:59:59Z");
  const earlier = event("2034-12-31T20:00:00+07:00");
  const months = groupUpcomingEvents([later, midnight, before, earlier], now);
  assert.deepEqual(months, [
    { title: "December 2034", label: "Dec 34", events: [earlier, before] },
    { title: "January 2035", label: "Jan 35", events: [midnight] },
    { title: "January 2036", label: "Jan 36", events: [later] },
  ]);
});

test("excludes past, missing, invalid and unpublished dates, including empty groups", () => {
  const excluded = [
    event(null), event(undefined), event("not a date"), event("2034-11-30T23:59:59Z"),
    ...["DRAFT", "COMPLETED", "CANCELLED"].map(status => event("2035-04-05T00:00:00Z", status)),
  ];
  assert.deepEqual(groupUpcomingEvents(excluded, now), []);
  const current = event(new Date(now).toISOString());
  assert.deepEqual(groupUpcomingEvents([...excluded, current], now)[0].events, [current]);
});
