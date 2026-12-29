import { expect, test } from "vitest"
import { randomFrom } from "@/registry/test/random"
import { addDays } from "./lib/time"
import { common, dayIn, eachDay, holds, instantOf, offsetOf, sunIn, sunOf, wallIn, worksOn } from "./lib/zones"

const at = (text: string) => Date.parse(text)
const hours = ([from, to]: [number, number]) => (to - from) / 36e5

test("half hours and quarters of an hour are right", () => {
  expect(offsetOf("Asia/Kolkata", at("2027-01-15T12:00Z")) / 6e4).toBe(330)
  expect(offsetOf("Asia/Kathmandu", at("2027-01-15T12:00Z")) / 6e4).toBe(345)
  expect(offsetOf("America/St_Johns", at("2027-07-15T12:00Z")) / 6e4).toBe(-150)
  expect(wallIn("Asia/Kolkata", at("2027-01-15T20:00Z"))).toBe("2027-01-16T01:30")
})
test("a day has 23 hours when the clocks go forward, and 25 when they go back", () => {
  expect(hours(dayIn("Europe/Berlin", "2027-03-27"))).toBe(24)
  expect(hours(dayIn("Europe/Berlin", "2027-03-28"))).toBe(23)
  expect(hours(dayIn("Europe/Berlin", "2027-10-31"))).toBe(25)
  expect(hours(dayIn("Europe/Istanbul", "2027-03-28"))).toBe(24)
  // Lord Howe goes only half an hour forward.
  expect(hours(dayIn("Australia/Lord_Howe", "2027-10-03"))).toBe(23.5)
})
test("a time that the clocks leave out is the moment of the change, and one they say twice is the first", () => {
  expect(new Date(instantOf("Europe/Berlin", "2027-03-28T02:30")).toISOString()).toBe("2027-03-28T01:00:00.000Z")
  expect(new Date(instantOf("Europe/Berlin", "2027-03-28T03:00")).toISOString()).toBe("2027-03-28T01:00:00.000Z")
  expect(new Date(instantOf("Europe/Berlin", "2027-10-31T02:30")).toISOString()).toBe("2027-10-31T00:30:00.000Z")
  // In Santiago midnight itself is left out.
  expect(wallIn("America/Santiago", dayIn("America/Santiago", "2027-09-05")[0])).toBe("2027-09-05T01:00")
})
test("working hours are found on each day, also past midnight, and not at the weekend", () => {
  const day = dayIn("Europe/Istanbul", "2027-02-12")
  const work = eachDay("America/New_York", day, "09:00", "17:00", worksOn())
  // It begins while New York still has its last hour of Thursday.
  expect(work.map(([from]) => wallIn("Europe/Istanbul", from))).toEqual(["2027-02-12T00:00", "2027-02-12T17:00"])
  expect(wallIn("America/New_York", work[1]![1])).toBe("2027-02-12T16:00")
  expect(eachDay("Europe/Istanbul", dayIn("Europe/Istanbul", "2027-02-13"), "09:00", "17:00", worksOn())).toEqual([])
  expect(eachDay("Europe/Istanbul", day, "22:00", "06:00").map(hours)).toEqual([6, 2])
  expect(eachDay("Europe/Istanbul", day, "00:00", "24:00").map(hours)).toEqual([24])
})
test("what is common to all", () => {
  expect(
    common([
      [
        [0, 5],
        [8, 12],
      ],
      [[3, 9]],
    ]),
  ).toEqual([
    [3, 5],
    [8, 9],
  ])
  expect(common([])).toEqual([])
  expect(holds([[0, 5]], [4, 6])).toBe(false)
  expect(holds([[0, 5]], [4, 5])).toBe(true)
})
test("the sun rises when it does", () => {
  const near = (day: string, place: [number, number], rise: string, set: string) => {
    const [from, to] = sunOf(day, place)!
    expect(Math.abs(from - at(`${day}T${rise}Z`))).toBeLessThan(4 * 6e4)
    expect(Math.abs(to - at(`${day}T${set}Z`))).toBeLessThan(4 * 6e4)
  }
  // Berlin on the longest day, Quito close to the equator.
  near("2027-06-21", [52.52, 13.405], "02:43", "19:33")
  near("2027-03-20", [-0.18, -78.47], "11:18", "23:25")
  expect(sunOf("2027-12-21", [69.65, 18.96])).toBeUndefined()
  expect(sunIn("Europe/Oslo", dayIn("Europe/Oslo", "2027-06-21"), [69.65, 18.96]).map(hours)).toEqual([24])
})
test("one day ends where the next one begins, in every zone and over every change", () => {
  const random = randomFrom(10)
  for (const zone of ["Europe/Berlin", "America/Santiago", "Australia/Lord_Howe", "Africa/Cairo", "Asia/Beirut"]) {
    let [, end] = dayIn(zone, "2026-12-31")
    for (let day = "2027-01-01"; day < "2028-03-02"; day = addDays(day, 1)) {
      const next = dayIn(zone, day)
      expect(next[0], `${zone} ${day}`).toBe(end)
      expect(wallIn(zone, next[0]).slice(0, 10)).toBe(day)
      end = next[1]
    }
    for (let turn = 0; turn < 100; turn++) {
      const wall = wallIn(zone, at("2027-01-01T00:00Z") + random.whole(0, 520_000) * 6e4)
      expect(wallIn(zone, instantOf(zone, wall))).toBe(wall)
    }
  }
})
