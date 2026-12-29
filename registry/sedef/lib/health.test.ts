import { expect, test } from "vitest"
import { eventsOn, type HealthEvent, healthOf } from "./health"
import { countOf } from "./time"

const event = (from: string, to: string | undefined, is: HealthEvent["is"] = "out"): HealthEvent => ({
  id: from + is,
  from,
  to,
  is,
  why: "",
})
const now = "2026-12-28T12:00"

test("a time over midnight counts on both days", () => {
  expect(healthOf([event("2026-12-26T23:30", "2026-12-27T01:00")], 3, now).out).toEqual([30, 60, 0])
})
test("no minute counts twice, and what was out and slow at once was out", () => {
  const { out, slow } = healthOf(
    [
      event("2026-12-27T09:00", "2026-12-27T10:00"),
      event("2026-12-27T09:30", "2026-12-27T10:30"),
      event("2026-12-27T09:00", "2026-12-27T12:00", "slow"),
    ],
    2,
    now,
  )
  expect([out, slow]).toEqual([
    [90, 0],
    [90, 0],
  ])
})
test("what is still going on lasts until now", () => {
  expect(healthOf([event("2026-12-28T11:15", undefined)], 1, now).out).toEqual([45])
})
test("one minute is enough for less than 100%, and a new service counts from its first day", () => {
  expect(healthOf([event("2026-12-01T10:00", "2026-12-01T10:01")], 90, now).share).toBe(0.9999)
  expect(healthOf([], 90, now).share).toBe(1)
  expect(healthOf([], 90, now, "2026-12-20").known).toBe(81)
  expect(healthOf([event("2026-12-28T06:00", "2026-12-28T09:00")], 90, now, "2026-12-28").share).toBe(0.75)
})
test("finds what touched a day, with its whole length", () => {
  const all = [event("2026-12-26T23:30", "2026-12-27T01:00"), event("2026-12-28T08:00", undefined)]
  expect(eventsOn(all, countOf("2026-12-27"), now).map(({ minutes }) => minutes)).toEqual([90])
  expect(eventsOn(all, countOf("2026-12-28"), now).map(({ minutes }) => minutes)).toEqual([240])
  expect(eventsOn(all, countOf("2026-12-25"), now)).toEqual([])
})
test("the share is what it is, and not a step less because of how a computer counts", () => {
  const day = "2026-12-28"
  // 1000 minutes with 10 of them out are 99%.
  expect(healthOf([event(`${day}T01:00`, `${day}T01:10`)], 1, `${day}T16:40`).share).toBe(0.99)
  for (let out = 0; out <= 1000; out++) {
    const to = `${String(Math.floor(out / 60)).padStart(2, "0")}:${String(out % 60).padStart(2, "0")}`
    expect(healthOf([event(`${day}T00:00`, `${day}T${to}`)], 1, `${day}T16:40`).share).toBe((1000 - out) / 1000)
  }
})
