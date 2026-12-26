// Run with node --experimental-strip-types --test tests/discovery.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { matches, localDay, eventDay } from "../src/app/components/discovery/filters.ts";

const event = {
  title: "Açık Hava", category: "Music", venueCity: "İzmir", venueName: "Kültürpark",
  location: "Venue", day: "2026-12-26", eventType: "free",
};
const check = (query, item = event, today = event.day) => matches(item, new URLSearchParams(query), today);

test("Turkish search and combined filters", () => {
  assert.ok(check("city=izmir&category=Music&price=free&q=acik+kulturpark+muzik&date=today"));
  for (const q of ["city=ankara", "city=online", "price=ticketed", "category=Sport", "q=opera"]) {
    assert.equal(check(q), false);
  }
});
test("online events ignore stale physical addresses", () => {
  const online = { ...event, location: "Online", eventType: "ticketed" };
  assert.ok(check("city=online&price=ticketed", online));
  assert.equal(check("city=izmir", online), false);
});
test("Istanbul midnight and weekend boundaries", () => {
  assert.equal(localDay(new Date("2026-12-25T21:01:00Z")), event.day);
  assert.ok(check("date=weekend", event, "2026-12-21"));
  assert.ok(check("date=weekend", { ...event, day: "2026-12-27" }));
  assert.equal(check("date=weekend", { ...event, day: "2027-01-02" }), false);
  assert.equal(check("date=today", event, "2026-12-25"), false);
});
test("late-night events keep their entered date on UTC and Istanbul servers", () => {
  assert.equal(eventDay(new Date("2026-12-26T23:30:00Z"), "23:30"), event.day);
  assert.equal(eventDay(new Date("2026-12-25T21:30:00Z"), "00:30"), event.day);
});
