import { expect, test } from "vitest"
import {
  addDays,
  momentOf,
  readTime,
  sayLength,
  sayRange,
  sayTime,
  sayWhen,
  startOfWeek,
  textOf,
  timesOf,
} from "./lib/time"

test("moments count over midnight, months and leap days", () => {
  expect(textOf(momentOf("2028-02-28T23:30") + 60)).toBe("2028-02-29T00:30")
  expect(textOf(momentOf("2027-01-01T00:00") - 1)).toBe("2026-12-31T23:59")
  expect([addDays("2026-12-31", 1), startOfWeek("2027-01-12"), startOfWeek("2027-01-12", 0)]).toEqual([
    "2027-01-01",
    "2027-01-11",
    "2027-01-10",
  ])
})
test.each([
  ["9", 540],
  ["930", 570],
  ["9.30", 570],
  ["09:30", 570],
  ["14:05", 845],
  ["2pm", 840],
  ["12 am", 0],
  ["12:15 p.m.", 735],
  ["٩:٣٠", 570],
  ["٩:٣٠ م", 1290],
  ["1430", 870],
  ["", undefined],
  ["25", undefined],
  ["9:75", undefined],
  ["14pm", undefined],
  ["soon", undefined],
])("reads %s", (typed, minute) => {
  expect(readTime(typed)).toBe(minute)
})
test("a value is one time or two in order, and nothing else", () => {
  expect(timesOf("09:00")).toEqual({ from: 540, to: undefined })
  expect(timesOf("22:00/24:00")).toEqual({ from: 1320, to: 1440 })
  for (const wrong of ["", undefined, "9:00", "24:00", "10:00/09:00", "10:00/10:00", "09:00/25:00"])
    expect(timesOf(wrong)).toBeUndefined()
})
test("each language says times in its own way", () => {
  expect(["tr-TR", "en-GB", "en-US", "ar-EG-u-hc-h23"].map((locale) => sayTime(540, locale))).toEqual([
    "09.00",
    "09:00",
    "9:00 AM",
    "٠٩:٠٠",
  ])
  expect(sayRange(1380, 1440, "tr-TR")).toBe("23.00 – 00.00")
  expect([396, 45, 0, 1440 * 2 + 250].map((minutes) => sayLength(minutes, "en-GB").replaceAll("\u00a0", " "))).toEqual([
    "6 hrs 36 mins",
    "45 mins",
    "0 mins",
    "2 days 4 hrs",
  ])
  expect(sayLength(396, "tr-TR")).toBe("6\u00a0sa 36\u00a0dk")
})
test("says from when to when", () => {
  const say = (start: string, end: string) => sayWhen({ start, end }, "tr-TR")
  expect(say("2027-01-12T09:00", "2027-01-12T10:30")).toBe("12 Ocak Salı, 09.00 – 10.30")
  expect(say("2027-01-12T23:00", "2027-01-13T01:00")).toBe("12 Ocak Salı, 23.00 – 01.00")
  expect(say("2027-01-12T09:00", "2027-01-14T17:00")).toBe("12 Ocak 09.00 – 14 Ocak 17.00")
  expect(say("2027-01-12", "2027-01-12")).toBe("12 Ocak Salı")
  expect(say("2027-01-12", "2027-01-14").replace("–", "-").replace(/\s/g, "")).toBe("12-14Ocak")
})
