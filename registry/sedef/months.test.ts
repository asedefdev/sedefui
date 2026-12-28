import { expect, test } from "vitest"
import { formatMonths, monthsOf } from "./lib/months"

test("reads one month and several in a row, and nothing else", () => {
  expect(monthsOf("2026-10")).toEqual({ from: "2026-10", to: "2026-10" })
  expect(monthsOf("2026-10/2027-01")).toEqual({ from: "2026-10", to: "2027-01" })
  for (const wrong of [
    undefined,
    "",
    "2026",
    "2026-13",
    "2026-00",
    "2026-1",
    "2027-01/2026-10",
    "2026-10/",
    "2026-10-01",
  ])
    expect(monthsOf(wrong), wrong).toBeUndefined()
})
test.each([
  ["en-GB", "October – December 2026"],
  ["tr-TR", "Ekim – Aralık 2026"],
])("says months in words in %s", (locale, text) => {
  expect(formatMonths("2026-10/2026-12", locale).replace(/\s?–\s?/, " – ")).toBe(text)
  expect(formatMonths("2026-10/2026-10", locale)).toBe(formatMonths("2026-10", locale))
  expect(formatMonths("no month", locale)).toBe("")
})
