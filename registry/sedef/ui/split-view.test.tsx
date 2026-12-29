import * as React from "react"
import { renderToString } from "react-dom/server"
import { afterEach, expect, onTestFinished, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Input } from "./input"
import { Item, ItemList } from "./item-list"
import { SplitView, type SplitViewProps } from "./split-view"

function Example({ width = 900, dir, ...props }: Partial<SplitViewProps> & { width?: number; dir?: "rtl" }) {
  const [at, setAt] = React.useState("Late delivery")
  const [isOpen, setOpen] = React.useState(false)
  return (
    <div dir={dir} style={{ width, height: 320 }}>
      <SplitView
        labels={{ divider: "Width of the list", back: "All cases" }}
        open={isOpen}
        onOpenChange={setOpen}
        list={
          <ItemList
            label="Cases"
            value={at}
            onValueChange={(value) => {
              setAt(value)
              setOpen(true)
            }}
          >
            {["Late delivery", "Wrong amount"].map((name) => (
              <Item key={name} value={name} title={name} />
            ))}
          </ItemList>
        }
        {...props}
      >
        <h2>{at}</h2>
        <Input aria-label="Answer" />
      </SplitView>
    </div>
  )
}
const box = (name: string) => document.querySelector(`[data-slot=split-view-${name}]`)!.getBoundingClientRect()
const line = () => page.getByRole("separator", { name: "Width of the list" })
/** A device whose screen folds down the middle. */
function foldAt(left: number, right: number) {
  const height = innerHeight
  Object.assign(window, {
    viewport: { segments: [new DOMRect(0, 0, left, height), new DOMRect(right, 0, innerWidth - right, height)] },
  })
  window.dispatchEvent(new Event("resize"))
}
afterEach(() => {
  delete (window as { viewport?: unknown }).viewport
})

test("both stand side by side, and the arrow keys move the line between them", async () => {
  const onSizeChange = vi.fn()
  await render(<Example defaultSize={40} onSizeChange={onSizeChange} />)
  await settle()
  expect(box("list").width).toBeCloseTo(360, 0)
  expect(box("detail").left).toBeCloseTo(box("list").right, 0)
  line().element().focus()
  await userEvent.keyboard("{ArrowRight}")
  expect(onSizeChange).toHaveBeenLastCalledWith(43)
  await userEvent.keyboard("{End}{End}")
  await settle()
  expect(box("detail").width).toBeCloseTo(260, 0)
  await userEvent.keyboard("{Enter}")
  expect(onSizeChange).toHaveBeenLastCalledWith(40)
})
test("shown smaller than it is, it still stands side by side", async () => {
  const { container } = await render(<Example />)
  container.style.scale = "0.5"
  window.dispatchEvent(new Event("resize"))
  await settle()
  expect(document.querySelector("[data-slot=split-view]")!.hasAttribute("data-narrow")).toBe(false)
})
test("from right to left the arrow keys follow the line", async () => {
  const onSizeChange = vi.fn()
  await render(<Example dir="rtl" defaultSize={40} onSizeChange={onSizeChange} />)
  expect(box("list").left).toBeGreaterThan(box("detail").left)
  line().element().focus()
  await userEvent.keyboard("{ArrowLeft}")
  expect(onSizeChange).toHaveBeenLastCalledWith(43)
})
test("the line is pulled, and Escape puts it back", async () => {
  const onSizeChange = vi.fn()
  await render(<Example defaultSize={40} onSizeChange={onSizeChange} />)
  const element = line().element() as HTMLElement
  element.setPointerCapture = () => {}
  const send = (type: string, clientX: number) =>
    element.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, button: 0, clientX }))
  send("pointerdown", 360)
  send("pointermove", 450)
  await expect.poll(() => box("list").width).toBeCloseTo(450, 0)
  send("pointerup", 450)
  expect(onSizeChange).toHaveBeenCalledExactlyOnceWith(50)
  send("pointerdown", 450)
  send("pointermove", 400)
  await userEvent.keyboard("{Escape}")
  await expect.element(line()).toHaveAttribute("aria-valuenow", "50")
  expect(onSizeChange).toHaveBeenCalledOnce()
})
test("on a phone one is shown at a time, and the focus goes there and back", async () => {
  await render(<Example width={360} />)
  await expect.poll(() => document.querySelector("[data-slot=split-view]")!.hasAttribute("data-narrow")).toBe(true)
  await settle()
  expect(document.querySelector("[data-slot=split-view-detail]")!.hasAttribute("inert")).toBe(true)
  await page.getByRole("button", { name: "Wrong amount" }).click()
  await expect.element(page.getByRole("button", { name: "All cases" })).toHaveFocus()
  expect(document.querySelector("[data-slot=split-view-list]")!.hasAttribute("inert")).toBe(true)
  await page.getByRole("button", { name: "All cases" }).click()
  await expect.element(page.getByRole("button", { name: "Wrong amount" })).toHaveFocus()
})
test("a page with a way back of its own gets no line for it, and the focus goes to the page", async () => {
  await render(<Example width={360} labels={{ divider: "Width of the list" }} />)
  await expect.poll(() => document.querySelector("[data-slot=split-view]")!.hasAttribute("data-narrow")).toBe(true)
  await page.getByRole("button", { name: "Wrong amount" }).click()
  await expect.poll(() => document.activeElement?.getAttribute("data-slot")).toBe("split-view-detail")
  await settle()
  const top = document.querySelector("[data-slot=split-view]")!.getBoundingClientRect().top
  expect(document.querySelector("h2")!.getBoundingClientRect().top).toBeCloseTo(top, 0)
})
test.each([
  { width: 360, open: false, list: [0, 360], detail: [360, 720], line: 1 },
  { width: 360, open: true, list: [-360, 0], detail: [0, 360], line: 1 },
  { width: 900, open: true, list: [0, 342], detail: [342, 900], line: 0 },
])("the picture from the server is right before anything is measured, $width wide, open: $open", async (one) => {
  const place = document.createElement("div")
  onTestFinished(() => place.remove())
  document.body.append(place)
  place.innerHTML = renderToString(<Example width={one.width} open={one.open} />)
  const { left } = place.getBoundingClientRect()
  for (const side of ["list", "detail"] as const) {
    expect(box(side).left - left).toBeCloseTo(one[side][0]!, 0)
    expect(box(side).right - left).toBeCloseTo(one[side][1]!, 0)
  }
  expect(getComputedStyle(place.querySelector("[data-slot=split-view-list]")!).paddingInlineEnd).toBe(
    one.width < 600 ? "0px" : "10px",
  )
  const back = [...place.querySelectorAll("button")].find((button) => button.textContent!.includes("All cases"))!
  expect(back.parentElement!.getBoundingClientRect().height > 1).toBe(one.line === 1)
})
test("nothing in it is built again when the width changes", async () => {
  const screen = await render(<Example width={900} />)
  const input = page.getByRole("textbox", { name: "Answer" })
  await input.fill("Half a sentence")
  const element = input.element()
  await screen.rerender(<Example width={360} />)
  await page.getByRole("button", { name: "Late delivery" }).click()
  await expect.element(input).toHaveValue("Half a sentence")
  await screen.rerender(<Example width={900} />)
  expect(document.querySelector("[aria-label=Answer]")).toBe(element)
})
test("on a device that folds, the two sides end at the fold", async () => {
  await render(<Example width={400} />)
  const { left } = document.querySelector("[data-slot=split-view]")!.getBoundingClientRect()
  await expect.poll(() => document.querySelector("[data-slot=split-view]")!.hasAttribute("data-narrow")).toBe(true)
  foldAt(left + 190, left + 210)
  await expect.poll(() => document.querySelector("[data-slot=split-view]")!.hasAttribute("data-fold")).toBe(true)
  await settle()
  expect(box("list").right - left).toBeCloseTo(190, 0)
  expect(box("detail").left - left).toBeCloseTo(210, 0)
  expect(document.querySelector("[role=separator]")).toBeNull()
  // Folded away, it is a phone again.
  delete (window as { viewport?: unknown }).viewport
  window.dispatchEvent(new Event("resize"))
  await expect.poll(() => document.querySelector("[data-slot=split-view]")!.hasAttribute("data-narrow")).toBe(true)
})
test.each(["light", "dark"])("has no axe violations in %s, wide and narrow", async (theme) => {
  setTheme(theme)
  const screen = await render(<Example />)
  await settle()
  await expectNoAxeViolations(screen.container)
  await screen.rerender(<Example width={360} />)
  await settle()
  await expectNoAxeViolations(screen.container)
})
