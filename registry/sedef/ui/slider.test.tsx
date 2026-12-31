import * as React from "react"
import { DirectionProvider } from "@base-ui/react/direction-provider"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { settle } from "@/registry/test/animations"
import { setTheme } from "@/registry/test/theme"
import { Field, FieldLabel } from "./field"
import { Slider, type SliderRange } from "./slider"

const marks = [
  { value: 20, label: "Clerk" },
  { value: 60, label: "Manager" },
]
const labels = { from: "From", to: "To" }
const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot=${name}]`)!
const track = () => (document.querySelector("[data-slot=slider-thumb]") ?? slot("slider-range")).parentElement!
/** Presses at one share of the track and pulls to another. */
function pull(target: Element, from: number, to: number, end: "up" | "escape" = "up") {
  const { left, width, top, height } = track().getBoundingClientRect()
  const fire = (type: string, share: number, on: EventTarget) =>
    on.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        pointerId: 1,
        button: 0,
        buttons: type === "pointerup" ? 0 : 1,
        clientX: left + width * share,
        clientY: top + height / 2,
      }),
    )
  fire("pointerdown", from, target)
  for (let step = 1; step <= 10; step++) fire("pointermove", from + ((to - from) * step) / 10, target)
  if (end === "up") fire("pointerup", to, target)
  else window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }))
}
function Range({ onCommit, start = [20, 50] }: { onCommit?: (value: SliderRange) => void; start?: SliderRange }) {
  const [value, setValue] = React.useState(start)
  return (
    <>
      <Slider aria-label="Amount" labels={labels} value={value} onValueChange={setValue} onValueCommitted={onCommit} />
      <output>{value.join(" to ")}</output>
    </>
  )
}
const said = () => document.querySelector("output")!.textContent

test("arrow keys go step by step, past the marks, and Shift goes ten steps", async () => {
  const [change, commit] = [vi.fn(), vi.fn()]
  await render(
    <Slider aria-label="Limit" defaultValue={18} marks={marks} onValueChange={change} onValueCommitted={commit} />,
  )
  const slider = page.getByRole("slider", { name: "Limit" })
  ;(slider.element() as HTMLElement).focus()
  await userEvent.keyboard("{ArrowRight}")
  expect(change).toHaveBeenLastCalledWith(19)
  await userEvent.keyboard("{Shift>}{ArrowRight}{/Shift}")
  expect(change).toHaveBeenLastCalledWith(29)
  expect(commit).toHaveBeenLastCalledWith(29)
  await userEvent.keyboard("{End}")
  expect(change).toHaveBeenLastCalledWith(100)
})
test("it says the value the way the app writes it, and the mark it has reached", async () => {
  await render(<Slider aria-label="Limit" value={24} format={(value) => `€${value}`} marks={marks} />)
  await expect.element(page.getByRole("slider")).toHaveAttribute("aria-valuetext", "€24, Clerk")
  expect(slot("slider-thumb").textContent).toContain("€24")
})
test("a pull stops at a mark, and the end of the pull is told once", async () => {
  const [change, commit] = [vi.fn(), vi.fn()]
  await render(
    <Slider aria-label="Limit" defaultValue={0} marks={marks} onValueChange={change} onValueCommitted={commit} />,
  )
  const thumb = slot("slider-thumb")
  const half = thumb.offsetWidth / 2 / track().offsetWidth
  pull(thumb, half, half + (1 - 2 * half) * 0.61)
  expect(change).toHaveBeenLastCalledWith(60)
  expect(commit).toHaveBeenCalledTimes(1)
  expect(commit).toHaveBeenCalledWith(60)
})
test("a press on the name of a mark goes there", async () => {
  const change = vi.fn()
  await render(<Slider aria-label="Limit" defaultValue={0} marks={marks} onValueChange={change} />)
  await page.getByRole("button", { name: "Manager" }).click()
  expect(change).toHaveBeenLastCalledWith(60)
})
const names = () => [...document.querySelectorAll<HTMLElement>("[data-slot=slider-names] button")]
const boxOf = (one: Element) => one.getBoundingClientRect()
/** No name is cut, none lies on another, and each still stands at its own mark. */
const check = () => {
  const all = names()
  const scale = boxOf(document.querySelector("[data-slot=slider-names]")!)
  const dots = [...document.querySelectorAll("[data-slot=slider-mark]")].map((one) => boxOf(one))
  for (const [index, one] of all.entries()) {
    expect(one.scrollWidth, one.textContent!).toBeLessThanOrEqual(one.clientWidth)
    const box = boxOf(one)
    expect(box.left).toBeGreaterThanOrEqual(scale.left - 1)
    expect(box.right).toBeLessThanOrEqual(scale.right + 1)
    expect(box.bottom).toBeLessThanOrEqual(scale.bottom + 1)
    const dot = dots[index]!.left + 2
    expect(dot > box.left - 1 && dot < box.right + 1, `${one.textContent} at its mark`).toBe(true)
    for (const other of all.slice(index + 1)) {
      const next = boxOf(other)
      const isApart = box.right <= next.left + 1 || next.right <= box.left + 1 || Math.abs(box.top - next.top) >= 12
      expect(isApart, `${one.textContent} and ${other.textContent}`).toBe(true)
    }
  }
  return new Set(all.map((one) => Math.round(boxOf(one).top))).size
}
test("the names take only the room of their own lines, from the first frame on", async () => {
  await render(
    <div className="text-base/8">
      <Slider aria-label="Limit" defaultValue={50} marks={marks} />
    </div>,
  )
  const [name] = names()
  expect(slot("slider-names").offsetHeight).toBe(name!.offsetHeight)
  await settle()
  expect(slot("slider-names").offsetHeight).toBe(name!.offsetHeight)
})
test.each(["ltr", "rtl"] as const)("names of marks that stand close together are not cut, %s", async (dir) => {
  const close = [
    { value: 0, label: "Nobody asks" },
    { value: 48, label: "Head of the region" },
    { value: 52, label: "Head of finance" },
    { value: 100, label: "The whole board" },
  ]
  const show = (width: number) => (
    <DirectionProvider direction={dir}>
      <div dir={dir} style={{ width }}>
        <Slider aria-label="Limit" defaultValue={50} marks={close} />
      </div>
    </DirectionProvider>
  )
  const screen = await render(show(620))
  await expect.poll(check).toBe(1)
  await screen.rerender(show(300))
  await expect.poll(check).toBe(2)
  // Together they are a little wider than the scale.
  await screen.rerender(show(460))
  await expect.poll(check).toBe(2)
  await page.getByRole("button", { name: "Head of finance", includeHidden: true }).click()
  await settle()
  expect(check()).toBe(2)
})
test("a range is pulled by its middle and keeps its length, also at the end of the scale", async () => {
  const commit = vi.fn()
  await render(<Range onCommit={commit} />)
  pull(slot("slider-range"), 0.35, 0.55)
  await expect.poll(said).toBe("41 to 71")
  expect(commit).toHaveBeenCalledTimes(1)
  pull(slot("slider-range"), 0.55, 1.4)
  await expect.poll(said).toBe("70 to 100")
})
test("a range in tenths is handed over without crumbs", async () => {
  const change = vi.fn()
  await render(
    <Slider aria-label="Amount" labels={labels} value={[0.1, 0.3]} onValueChange={change} max={1} step={0.1} />,
  )
  pull(slot("slider-range"), 0.2, 0.41)
  expect(change).toHaveBeenLastCalledWith([0.3, 0.5])
  expect(change.mock.calls.flat(2).every((one) => String(one).length <= 3)).toBe(true)
})
test("Escape puts a range back where it was", async () => {
  const commit = vi.fn()
  await render(<Range onCommit={commit} />)
  pull(slot("slider-range"), 0.35, 0.6, "escape")
  await expect.poll(said).toBe("20 to 50")
  expect(commit).not.toHaveBeenCalled()
})
test("right to left, a pull to the left makes it more", async () => {
  await render(
    <DirectionProvider direction="rtl">
      <div dir="rtl">
        <Range />
      </div>
    </DirectionProvider>,
  )
  pull(slot("slider-range"), 0.65, 0.45)
  await expect.poll(said).toBe("41 to 71")
  ;(page.getByRole("slider", { name: "To" }).element() as HTMLElement).focus()
  await userEvent.keyboard("{ArrowLeft}")
  await expect.poll(said).toBe("41 to 72")
})
test("the ends of a range have names and never meet", async () => {
  await render(<Range start={[45, 50]} />)
  ;(page.getByRole("slider", { name: "From" }).element() as HTMLElement).focus()
  await userEvent.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}")
  await expect.poll(said).toBe("46 to 50")
})
test("a disabled one stays where it is", async () => {
  const change = vi.fn()
  await render(
    <Slider aria-label="Amount" labels={labels} value={[20, 50]} onValueChange={change} marks={marks} disabled />,
  )
  pull(slot("slider-range"), 0.35, 0.6)
  await expect.element(page.getByRole("button", { name: "Clerk" })).toBeDisabled()
  expect(change).not.toHaveBeenCalled()
})
test("a label names it, a form gets its value, and a reset brings back the first one", async () => {
  await render(
    <form>
      <Field name="limit">
        <FieldLabel>Limit</FieldLabel>
        <Slider name="limit" defaultValue={30} />
      </Field>
      <button type="reset">Reset</button>
    </form>,
  )
  const form = document.querySelector("form")!
  ;(page.getByRole("slider", { name: "Limit" }).element() as HTMLElement).focus()
  await userEvent.keyboard("{ArrowRight}")
  await expect.poll(() => new FormData(form).get("limit")).toBe("31")
  await page.getByRole("button", { name: "Reset" }).click()
  await expect.poll(() => new FormData(form).get("limit")).toBe("30")
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  await render(
    <main>
      <Slider aria-label="Limit" defaultValue={30} marks={marks} />
      <Slider aria-label="Amount" labels={labels} defaultValue={[20, 50]} bars={[1, 4, 2]} />
    </main>,
  )
  await settle()
  await expectNoAxeViolations(document.body)
})
