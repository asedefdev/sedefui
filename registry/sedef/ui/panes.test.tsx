import * as React from "react"
import { beforeEach, expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"

import { Panes, type PanesProps } from "./panes"

const began = vi.fn()
function Letter() {
  React.useEffect(() => {
    began()
  }, [])
  return <textarea aria-label="Answer" />
}
const panes: PanesProps["panes"] = [
  { id: "views", name: "Views", min: 120, size: 20, content: <button type="button">Mine</button> },
  { id: "cases", name: "Cases", min: 160, size: 30, content: <p style={{ height: 900 }}>C-311</p> },
  { id: "letter", name: "Letter", min: 200, size: 50, content: <Letter /> },
]
function Desk({ width = 840, dir, remember }: { width?: number; dir?: string; remember?: string }) {
  return (
    <div dir={dir} style={{ width, height: 400 }}>
      <Panes panes={panes} divider={(before, after) => `Between ${before} and ${after}`} remember={remember} />
    </div>
  )
}
const widthOf = (name: string) =>
  Math.round(document.querySelector(`[role=group][aria-label=${name}]`)!.parentElement!.getBoundingClientRect().width)
const line = (name: string) => page.getByRole("separator", { name })
/** Until the panes have been measured, there is nothing to pull. */
const ready = (name: string) => expect.element(line(name)).toHaveAttribute("tabindex", "0")
const pullBy = async (name: string, x: number, isMeant = true) => {
  await ready(name)
  const element = line(name).element()
  const box = element.getBoundingClientRect()
  const send = (type: string, by: number, on: EventTarget = window) =>
    on.dispatchEvent(
      new PointerEvent(type, { bubbles: true, pointerId: 1, clientX: box.left + by, clientY: box.top + 40 }),
    )
  // The pointer of a test is not a real one, so it cannot be held.
  element.setPointerCapture = () => undefined
  send("pointerdown", 0, element)
  send("pointermove", x / 2)
  send("pointermove", x)
  if (isMeant) send("pointerup", x)
  else window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }))
}

beforeEach(async () => {
  localStorage.clear()
  began.mockClear()
  await page.viewport(1000, 700)
})

test("each one has its share, and a pulled line moves only its two sides", async () => {
  await render(<Desk />)
  await expect.poll(() => [widthOf("Views"), widthOf("Cases"), widthOf("Letter")]).toEqual([160, 240, 400])
  await pullBy("Between Views and Cases", 30)
  await expect.poll(() => [widthOf("Views"), widthOf("Cases"), widthOf("Letter")]).toEqual([190, 210, 400])
  await pullBy("Between Views and Cases", 50, false)
  await expect.poll(() => widthOf("Views")).toBe(190)
})

test("pulled much further, one closes with its name, and opens again with what was in it", async () => {
  await render(<Desk />)
  await page.getByRole("textbox", { name: "Answer" }).fill("Dear Lena")
  await pullBy("Between Cases and Letter", 380)
  await expect.element(page.getByRole("button", { name: "Letter" })).toBeVisible()
  expect(document.querySelector("textarea")!.closest("[inert]")).not.toBeNull()
  await page.getByRole("button", { name: "Letter" }).click()
  await expect.element(page.getByRole("textbox", { name: "Answer" })).toHaveValue("Dear Lena")
  expect(began).toHaveBeenCalledOnce()
})

test("the arrow keys move the line, one more step closes, and Enter brings the first sizes back", async () => {
  await render(<Desk />)
  await ready("Between Views and Cases")
  line("Between Views and Cases").element().focus()
  await userEvent.keyboard("{ArrowLeft}")
  await expect.poll(() => widthOf("Views")).toBe(136)
  await userEvent.keyboard("{ArrowLeft}")
  await expect.poll(() => widthOf("Views")).toBe(120)
  await userEvent.keyboard("{ArrowLeft}")
  await expect.element(page.getByRole("button", { name: "Views" })).toBeVisible()
  await userEvent.keyboard("{ArrowRight}")
  await expect.element(page.getByRole("button", { name: "Mine" })).toBeVisible()
  await userEvent.keyboard("{Enter}")
  await expect.poll(() => widthOf("Views")).toBe(160)
})

test("from right to left everything is the other way round", async () => {
  await render(<Desk dir="rtl" />)
  await expect.poll(() => widthOf("Views")).toBe(160)
  await pullBy("Between Views and Cases", -30)
  await expect.poll(() => widthOf("Views")).toBe(190)
  await ready("Between Views and Cases")
  line("Between Views and Cases").element().focus()
  await userEvent.keyboard("{ArrowRight}")
  await expect.poll(() => widthOf("Views")).toBe(166)
})

test("without enough room the smallest closes, and comes back with the room", async () => {
  const { rerender } = await render(<Desk width={500} />)
  await expect.element(page.getByRole("button", { name: "Views" })).toBeVisible()
  await expect.element(page.getByText("C-311")).toBeVisible()
  await rerender(<Desk width={840} />)
  await expect.element(page.getByRole("button", { name: "Mine" })).toBeVisible()
  expect(began).toHaveBeenCalledOnce()
})

test("on a phone they stand below one another, and one is open", async () => {
  await render(<Desk width={320} />)
  await expect.element(page.getByRole("textbox", { name: "Answer" })).toBeVisible()
  await page.getByRole("button", { name: "Cases" }).click()
  await expect.element(page.getByText("C-311")).toBeVisible()
  await expect.element(page.getByRole("button", { name: "Letter" })).toBeVisible()
  await expect.element(page.getByRole("group", { name: "Cases" })).toHaveFocus()
  expect(widthOf("Cases")).toBe(320)
})

test("the keyboard reaches a pane that scrolls and holds only text", async () => {
  await render(<Desk />)
  await ready("Between Views and Cases")
  await expect.element(page.getByRole("group", { name: "Cases" })).toHaveAttribute("tabindex", "0")
  await expect.element(page.getByRole("group", { name: "Views" })).toHaveAttribute("tabindex", "-1")
  await expect.element(page.getByRole("group", { name: "Letter" })).toHaveAttribute("tabindex", "-1")
})

test("the browser remembers the place, and what it cannot read does no harm", async () => {
  const first = await render(<Desk remember="cases" />)
  await expect.poll(() => widthOf("Views")).toBe(160)
  await pullBy("Between Views and Cases", 30)
  await expect.poll(() => widthOf("Views")).toBe(190)
  await first.unmount()
  const second = await render(<Desk remember="cases" />)
  await expect.poll(() => widthOf("Views")).toBe(190)
  await second.unmount()
  localStorage.setItem("sedef-panes-cases", '{"sizes":{"views":"much"}}')
  await render(<Desk remember="cases" />)
  await expect.poll(() => widthOf("Views")).toBe(160)
})

test.each(["light", "dark"] as const)("is accessible in %s", async (theme) => {
  setTheme(theme)
  await render(
    <main className="bg-background p-4 text-foreground">
      <Desk width={500} />
    </main>,
  )
  await expect.element(page.getByRole("button", { name: "Views" })).toBeVisible()
  await settle()
  await expectNoAxeViolations(document.body)
})
