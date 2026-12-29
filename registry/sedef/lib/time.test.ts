import { expect, test } from "vitest"
import { readTime, sayLength } from "./time"

const plain = (minutes: number) => sayLength(minutes, "en").replace(/\u00a0/g, " ")

test("a length never has sixty minutes", () => {
  expect([59.4, 59.7, 119.8, 1439.9, 0].map(plain)).toEqual(["59 min", "1 hr", "2 hr", "1 day", "0 min"])
  expect([90, 1500].map(plain)).toEqual(["1 hr 30 min", "1 day 1 hr"])
})
test.each<[string, number | undefined]>([
  ["9", 540],
  ["9:", 540],
  ["930", 570],
  ["9.30", 570],
  ["9 . 30 pm", 1290],
  ["2pm", 840],
  ["2 p.m.", 840],
  ["12 am", 0],
  ["٩:٣٠ ص", 570],
  ["9.30.", undefined],
  ["13pm", undefined],
  ["24:00", undefined],
])("the time %s", (typed, minute) => {
  expect(readTime(typed)).toBe(minute)
})
test("a long text that is no time is seen at once", () => {
  const start = performance.now()
  expect(readTime(`9${" ".repeat(50_000)}x`)).toBeUndefined()
  expect(performance.now() - start).toBeLessThan(500)
})
