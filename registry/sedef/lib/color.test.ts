import { expect, test } from "vitest"
import { hexOfHsv, hsvOf, nearestReadable, readColor, readableFrom } from "./color"
import { contrast } from "./define-theme"

test("a color is read however it was copied", () => {
  for (const text of ["#1d5fae", " 1D5FAE ", "rgb(29, 95, 174)", "rgb(29 95 174)", "rgba(29,95,174,1)", "29, 95, 174"])
    expect(readColor(text), text).toBe("#1d5fae")
  expect(readColor("#15a")).toBe("#1155aa")
  expect(readColor("9 8 7")).toBe("#090807")
  for (const start of ["#15a", "29 95 1"]) expect(readColor(start, false)).toBeUndefined()
  for (const text of ["", "#1d5f", "blue", "rgb(300, 0, 0)", "#1d5fag", "rgba(1, 2, 3, 0.5)"])
    expect(readColor(text), text).toBeUndefined()
})

test("every color comes back from how strong and light it is", () => {
  expect(hsvOf("#ff0000")).toEqual({ h: 0, s: 1, v: 1 })
  expect(hsvOf("#00ff00").h).toBe(120)
  expect(hsvOf("#0000ff").h).toBe(240)
  for (let at = 0; at < 0xffffff; at += 9973) {
    const hex = `#${at.toString(16).padStart(6, "0")}`
    expect(hexOfHsv(hsvOf(hex))).toBe(hex)
  }
})

test("a gray keeps the hue of before, and black its strength too", () => {
  const before = { h: 210, s: 0.8, v: 0.7 }
  expect(hsvOf("#808080", before)).toMatchObject({ h: 210, s: 0 })
  expect(hsvOf("#000000", before)).toEqual({ h: 210, s: 0.8, v: 0 })
})

test("the nearest tone can just be read, and keeps its hue", () => {
  const light = nearestReadable("#f0a020", "#ffffff")!
  expect(contrast(light, "#ffffff")).toBeGreaterThanOrEqual(4.5)
  expect(contrast(light, "#ffffff")).toBeLessThan(4.7)
  const dark = nearestReadable("#1d3f7e", "#14161b")!
  expect(contrast(dark, "#14161b")).toBeGreaterThanOrEqual(4.5)
  expect(Math.abs(hsvOf(dark).h - hsvOf("#1d3f7e").h)).toBeLessThan(12)
  expect(nearestReadable("#1d5fae", "#ffffff")).toBe("#1d5fae")
  expect(nearestReadable("#777777", "#777777")).toBeDefined()
  expect(nearestReadable("#777777", "#777777", 6)).toBeUndefined()
})

test("the line of what can be read lies where it begins", () => {
  for (const words of ["#ffffff", "#14161b"])
    for (const h of [0, 60, 210, 300])
      for (const { s, v } of readableFrom(h, words)) {
        const ratios = [v - 0.02, v + 0.02].map((one) => contrast(hexOfHsv({ h, s, v: one }), words) >= 4.5)
        expect(ratios).toEqual(words === "#ffffff" ? [true, false] : [false, true])
      }
  // White words can be read on the strongest blue there is, so the line leaves at the top.
  expect(readableFrom(240, "#ffffff").at(-1)!.s).toBeLessThan(1)
})
