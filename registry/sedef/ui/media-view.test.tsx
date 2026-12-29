import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"

import { type MediaPage, type MediaPlace, MediaView } from "./media-view"

const labels = {
  keys: "Plus and minus zoom",
  smaller: "Smaller",
  larger: "Larger",
  whole: "See the whole page",
  turn: "Turn",
  pages: "Pages",
  places: "What was read",
}
const paper = (name: string) => (
  <div data-testid={name} className="size-full bg-card">
    {name}
  </div>
)
const pages: MediaPage[] = [
  { id: "1", name: "Invoice", width: 600, height: 800, view: paper("invoice") },
  { id: "2", name: "Photo", width: 800, height: 600, view: paper("photo") },
  { id: "3", name: "Late", width: 600, height: 800 },
]
const places: MediaPlace[] = [
  { id: "total", name: "Total", value: "€48,210.00", page: "1", x: 400, y: 600, width: 150, height: 30 },
  { id: "damage", name: "Damage", value: "One corner", page: "2", x: 60, y: 60, width: 120, height: 90 },
]
const show = (props: Partial<React.ComponentProps<typeof MediaView>> = {}) => (
  <div className="w-[60rem] bg-background p-4 text-foreground">
    <MediaView label="Papers" pages={pages} places={places} labels={labels} locale="en" {...props} />
  </div>
)
const stage = () => page.getByRole("group", { name: /^Papers/ }).element() as HTMLElement
const sheet = () => stage().querySelector<HTMLElement>(":scope > :not([inert])")!
const middle = (one: Element) => {
  const { left, top, width, height } = one.getBoundingClientRect()
  return { x: left + width / 2, y: top + height / 2 }
}
const fire = (type: string, x: number, y: number, more = {}) =>
  stage().dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      pointerId: 1,
      button: 0,
      clientX: x,
      clientY: y,
      ...more,
    }),
  )

test("a press on what was read goes to the place it was read from", async () => {
  const change = vi.fn()
  await render(show({ onPlaceChange: change }))
  await userEvent.click(page.getByRole("button", { name: /Total/ }))
  expect(change).toHaveBeenLastCalledWith("total")
  await settle()
  const box = sheet().getBoundingClientRect()
  const scale = box.width / 600
  const [at, center] = [{ x: box.left + 475 * scale, y: box.top + 615 * scale }, middle(stage())]
  expect(Math.abs(at.x - center.x)).toBeLessThan(2)
  expect(Math.abs(at.y - center.y)).toBeLessThan(2)
})

test("a place on another page opens that page, and leaving it stays there", async () => {
  await render(show())
  await userEvent.click(page.getByRole("button", { name: /Damage/ }))
  await expect.element(page.getByRole("tab", { name: "Photo" })).toHaveAttribute("aria-selected", "true")
  await userEvent.click(page.getByRole("button", { name: /Damage/ }))
  await expect.element(page.getByRole("tab", { name: "Photo" })).toHaveAttribute("aria-selected", "true")
  await expect
    .poll(() => page.getByRole("button", { name: /See the whole page/ }).element().textContent)
    .toContain("100%")
})

test("the keys zoom, move and turn, and the page never leaves the stage", async () => {
  await render(show())
  stage().focus()
  await userEvent.keyboard("++")
  await expect
    .poll(() => page.getByRole("button", { name: /See the whole page/ }).element().textContent)
    .toContain("196%")
  for (let press = 0; press < 40; press++) await userEvent.keyboard("{ArrowDown}")
  await settle()
  expect(sheet().getBoundingClientRect().bottom).toBeGreaterThan(stage().getBoundingClientRect().bottom - 40)
  await userEvent.keyboard("0r")
  await settle()
  const { width, height } = sheet().getBoundingClientRect()
  expect(width).toBeGreaterThan(height)
})

test("Home and End go to the first and the last page, from the page and from the small pictures", async () => {
  await render(show())
  const tab = (name: string) => page.getByRole("tab", { name })
  stage().focus()
  await userEvent.keyboard("{End}")
  await expect.element(tab("Late")).toHaveAttribute("aria-selected", "true")
  expect(document.activeElement).toBe(stage())
  await userEvent.keyboard("{PageUp}")
  await expect.element(tab("Photo")).toHaveAttribute("aria-selected", "true")
  await userEvent.keyboard("{Home}{PageUp}")
  await expect.element(tab("Invoice")).toHaveAttribute("aria-selected", "true")
  await userEvent.keyboard("{PageDown}")
  await expect.element(tab("Photo")).toHaveAttribute("aria-selected", "true")
  ;(tab("Photo").element() as HTMLElement).focus()
  await userEvent.keyboard("{End}")
  await expect.element(tab("Late")).toHaveAttribute("aria-selected", "true")
  await expect.element(tab("Late")).toHaveFocus()
  await userEvent.keyboard("{Home}")
  await expect.element(tab("Invoice")).toHaveFocus()
})

test("with a single page, those keys are left to the page around it", async () => {
  await render(show({ pages: pages.slice(0, 1), places: [] }))
  const event = new KeyboardEvent("keydown", { key: "End", bubbles: true, cancelable: true })
  stage().dispatchEvent(event)
  expect(event.defaultPrevented).toBe(false)
})

test("it is pulled at the pointer", async () => {
  await render(show())
  await userEvent.click(page.getByRole("button", { name: "Larger" }))
  await userEvent.click(page.getByRole("button", { name: "Larger" }))
  await settle()
  const [before, { x, y }] = [sheet().getBoundingClientRect().top, middle(stage())]
  vi.spyOn(stage(), "setPointerCapture").mockImplementation(() => {})
  fire("pointerdown", x, y)
  fire("pointermove", x, y + 30)
  await expect.poll(() => Math.round(sheet().getBoundingClientRect().top - before)).toBe(30)
  fire("pointerup", x, y + 30)
})

test("the wheel scrolls the page around it, and zooms only with Ctrl", async () => {
  await render(show())
  const wheel = (ctrlKey: boolean) => {
    const event = new WheelEvent("wheel", { deltaY: -100, ctrlKey, bubbles: true, cancelable: true })
    stage().dispatchEvent(event)
    return event.defaultPrevented
  }
  expect(wheel(false)).toBe(false)
  await expect
    .poll(() => page.getByRole("button", { name: /See the whole page/ }).element().textContent)
    .toContain("100%")
  expect(wheel(true)).toBe(true)
  await expect
    .poll(() => page.getByRole("button", { name: /See the whole page/ }).element().textContent)
    .toContain("174%")
})

test("the arrow keys go through the pages, and one that is loading says so", async () => {
  await render(show())
  ;(page.getByRole("tab", { name: "Invoice" }).element() as HTMLElement).focus()
  await userEvent.keyboard("{ArrowRight}{ArrowDown}")
  await expect.element(page.getByRole("tab", { name: "Late" })).toHaveAttribute("aria-selected", "true")
  await expect.poll(() => sheet().dataset.busy).toBe("")
})

test.each(["light", "dark"] as const)("is accessible in %s", async (theme) => {
  setTheme(theme)
  await render(show({ place: "total" }))
  await settle()
  await expectNoAxeViolations(document.body)
})
