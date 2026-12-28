import { afterEach, expect, test, vi } from "vitest"
import { cdp } from "vitest/browser"
import { render } from "vitest-browser-react"
import { smoothHeight } from "../lib/motion"
import { RollingNumber } from "./rolling-number"

const media = (value: string) =>
  (cdp() as unknown as { send(method: string, params: object): Promise<unknown> }).send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value }],
  })
afterEach(() => media(""))

const number = () => document.querySelector<HTMLElement>("[data-slot=rolling-number]")!
const columns = () => [...document.querySelectorAll<HTMLElement>(".rolling > span")]
const at = () => columns().map((one) => Number(one.style.getPropertyValue("--at")))
const frame = () => new Promise(requestAnimationFrame)
const rest = () => expect.poll(() => columns().length).toBe(0)
const fades = () => document.getAnimations().length

test("only the digits that change roll, through the ones between, and nothing is left behind", async () => {
  const view = await render(<RollingNumber>1.250 kişi</RollingNumber>)
  await view.rerender(<RollingNumber>1.290 kişi</RollingNumber>)
  expect(columns()).toHaveLength(1)
  expect(columns()[0]!.dataset.digits).toBe(" \n0\n1\n2\n3\n4\n5\n6\n7\n8\n9")
  const seen = new Set<number>()
  while (columns().length > 0 && seen.size < 200) {
    seen.add(at()[0]!)
    await frame()
  }
  expect([...seen].filter((one) => one > 5 && one < 9).length).toBeGreaterThan(3)
  expect(fades()).toBe(0)
  await rest()
  expect(number().childElementCount).toBe(0)
  expect(number().getAttribute("style") ?? "").toBe("")
  expect(CSS.highlights.get("rolling")!.size).toBe(0)
})

test("the text is right at once, also while it rolls", async () => {
  const view = await render(<RollingNumber>120</RollingNumber>)
  for (const next of ["135", "150", "9", "1.000"]) {
    await view.rerender(<RollingNumber>{next}</RollingNumber>)
    expect(number().textContent).toBe(next)
  }
  await rest()
  expect(number().textContent).toBe("1.000")
})

test("a column lies exactly over its digit, and the digit waits unseen", async () => {
  const view = await render(
    <p dir="rtl" style={{ font: "500 40px/2 sans-serif", scale: "0.5" }}>
      <RollingNumber>١٢٠ ج.م.</RollingNumber>
    </p>,
  )
  await view.rerender(
    <p dir="rtl" style={{ font: "500 40px/2 sans-serif", scale: "0.5" }}>
      <RollingNumber>١٥٠ ج.م.</RollingNumber>
    </p>,
  )
  const text = number().firstChild as Text
  const range = new Range()
  range.setStart(text, 1)
  range.setEnd(text, 2)
  const [digit, column] = [range.getBoundingClientRect(), columns()[0]!.getBoundingClientRect()]
  for (const side of ["left", "top", "width", "height"] as const) expect(column[side]).toBeCloseTo(digit[side], 0)
  expect(columns()[0]!.dataset.digits).toContain("\n٥\n")
  expect([...CSS.highlights.get("rolling")!].map(String)).toEqual(["٥"])
  expect(getComputedStyle(number(), "::highlight(rolling)").color).toBe("rgba(0, 0, 0, 0)")
})

test("a new value on the way goes on from where the digits are", async () => {
  const view = await render(<RollingNumber>10</RollingNumber>)
  await view.rerender(<RollingNumber>90</RollingNumber>)
  while (at()[0]! < 3) await frame()
  const before = at()[0]!
  await view.rerender(<RollingNumber>20</RollingNumber>)
  expect(at()[0]).toBeCloseTo(before, 5)
  await rest()
})

test("a longer number keeps its ones in place, and the new digit comes in from nothing", async () => {
  const view = await render(<RollingNumber>95</RollingNumber>)
  // Held at the first frame.
  const held = vi.spyOn(window, "requestAnimationFrame").mockReturnValueOnce(1)
  await view.rerender(<RollingNumber>105</RollingNumber>)
  held.mockRestore()
  // The tens and the new hundreds. The five stays.
  expect(at().sort()).toEqual([-1, 9])
})

test("no digit goes back first, when the frame began before the number changed", async () => {
  const view = await render(<RollingNumber>10</RollingNumber>)
  // On a busy page the browser gives a frame the time at which it began, which can be long before the change.
  const real = window.requestAnimationFrame
  const late = vi.spyOn(window, "requestAnimationFrame")
  late.mockImplementationOnce((step) => real((now) => step(now - 60)))
  await view.rerender(<RollingNumber>40</RollingNumber>)
  let last = 1
  while (columns().length > 0) {
    expect(at()[0]).toBeGreaterThanOrEqual(last)
    last = at()[0]!
    await new Promise(real)
  }
  late.mockRestore()
})

test("a number that rolls never fades, whatever changes around it", async () => {
  const view = await render(<RollingNumber>09.00’da</RollingNumber>)
  for (const next of ["13.45’te", "14.00’te", "10.00’da"]) {
    await view.rerender(<RollingNumber>{next}</RollingNumber>)
    expect(columns().length).toBeGreaterThan(0)
    expect(fades()).toBe(0)
  }
  await rest()
  // Words fade alone, and stop as soon as a digit rolls.
  await view.rerender(<RollingNumber>10.00’a</RollingNumber>)
  expect(fades()).toBe(1)
  await view.rerender(<RollingNumber>11.00’e</RollingNumber>)
  expect(fades()).toBe(0)
})

test("words fade in only where no number rolls", async () => {
  const view = await render(<RollingNumber>1 field to look at</RollingNumber>)
  await view.rerender(<RollingNumber>2 fields to look at</RollingNumber>)
  expect(columns()).toHaveLength(1)
  expect(fades()).toBe(0)
  await view.rerender(<RollingNumber>All done</RollingNumber>)
  expect(columns()).toHaveLength(0)
  expect(fades()).toBeGreaterThan(0)
})

test("it works in several texts, and inside something that follows its height", async () => {
  const example = (done: number) => (
    <div ref={smoothHeight}>
      <RollingNumber>
        {done} of {12}
      </RollingNumber>
    </div>
  )
  const view = await render(example(3))
  await view.rerender(example(4))
  expect(columns()).toHaveLength(1)
  await frame()
  expect(fades()).toBe(0)
  await view.unmount()
  expect(CSS.highlights.get("rolling")!.size).toBe(0)
})

test("for people who ask for less motion the number is simply there", async () => {
  await media("reduce")
  const view = await render(<RollingNumber>10</RollingNumber>)
  await view.rerender(<RollingNumber>20</RollingNumber>)
  expect(columns()).toHaveLength(0)
  expect(fades()).toBe(0)
})

test("a browser without highlights lets the number fade", async () => {
  vi.stubGlobal("Highlight", undefined)
  const view = await render(<RollingNumber>10</RollingNumber>)
  await view.rerender(<RollingNumber>20</RollingNumber>)
  expect(columns()).toHaveLength(0)
  expect(fades()).toBe(1)
  vi.unstubAllGlobals()
})

test("other ways to change a text roll too: a node of React beside an icon, and a text that comes anew", async () => {
  const view = await render(
    <RollingNumber>
      <b>{5}</b> of {9}
    </RollingNumber>,
  )
  await view.rerender(
    <RollingNumber>
      <b>{6}</b> of {8}
    </RollingNumber>,
  )
  expect(columns()).toHaveLength(2)
  await rest()
  expect(number().textContent).toBe("6 of 8")
})
