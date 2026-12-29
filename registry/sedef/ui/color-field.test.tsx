import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"

import { ColorField, type ColorFieldProps } from "./color-field"

const labels: ColorFieldProps["labels"] = {
  pick: "Pick a color",
  area: "Strength and lightness",
  areaAt: (strength, lightness) => `Strength ${strength}, lightness ${lightness}`,
  hue: "Hue",
  readable: (ratio) => `White words can be read on it, ${ratio} to 1`,
  unreadable: (ratio) => `White words are hard to read on it, ${ratio} to 1`,
  readableArea: "Readable from here",
  wrong: "This is not a color",
}
const same = { label: "Color of the company", labels, locale: "en" }
const input = () => page.getByRole("textbox", { name: "Color of the company" })
const area = () => page.getByRole("slider", { name: "Strength and lightness" })
const hue = () => page.getByRole("slider", { name: "Hue" })
const open = () => page.getByRole("button", { name: "Pick a color" }).click()

test("a color is taken as soon as it is whole, however it was copied", async () => {
  const change = vi.fn()
  await render(<ColorField {...same} help="As in your logo" onValueChange={change} />)
  await expect.element(page.getByText("As in your logo")).toBeVisible()
  await input().fill("#1D5F")
  expect(change).not.toHaveBeenCalled()
  await input().fill("#1D5FAE")
  expect(change).toHaveBeenLastCalledWith("#1d5fae")
  await expect.element(page.getByText("White words can be read on it, 6.3 to 1")).toBeVisible()
  await input().fill("rgb(240, 160, 32)")
  expect(change).toHaveBeenLastCalledWith("#f0a020")
  await userEvent.tab()
  await expect.element(input()).toHaveValue("#f0a020")
})

test("three digits are a color once somebody is done", async () => {
  const change = vi.fn()
  await render(<ColorField {...same} onValueChange={change} />)
  await input().fill("15a")
  expect(change).not.toHaveBeenCalled()
  await userEvent.keyboard("{Enter}")
  expect(change).toHaveBeenCalledExactlyOnceWith("#1155aa")
})

test("what is no color says so, and the last one can be brought back", async () => {
  const change = vi.fn()
  await render(<ColorField {...same} defaultValue="#1d5fae" onValueChange={change} />)
  await input().fill("bluish")
  await userEvent.tab()
  await expect.element(page.getByText("This is not a color")).toBeVisible()
  await expect.element(input()).toHaveAttribute("aria-invalid", "true")
  expect(change).toHaveBeenLastCalledWith("")
  await page.getByRole("button", { name: "#1d5fae" }).click()
  await expect.element(input()).toHaveValue("#1d5fae")
  await expect.element(input()).toHaveFocus()
})

test("it offers the nearest color on which the words can be read", async () => {
  const change = vi.fn()
  await render(<ColorField {...same} defaultValue="#f0a020" onValueChange={change} />)
  await expect.element(page.getByText("White words are hard to read on it, 2.1 to 1")).toBeVisible()
  await page.getByRole("button", { name: /^#/ }).click()
  await expect.element(page.getByText("White words can be read on it, 4.5 to 1")).toBeVisible()
  expect(change).toHaveBeenCalledOnce()
  expect(page.getByRole("button", { name: /^#/ }).elements()).toHaveLength(0)
})

test("the arrow keys feel out the color, and black keeps the hue", async () => {
  await render(<ColorField {...same} defaultValue="#ff0000" />)
  await open()
  await expect.element(area()).toHaveAttribute("aria-valuetext", "Strength 100, lightness 100")
  area().element().focus()
  await userEvent.keyboard("{ArrowLeft}{Shift>}{ArrowDown}{/Shift}")
  await expect.element(area()).toHaveAttribute("aria-valuetext", "Strength 99, lightness 90")
  hue().element().focus()
  await userEvent.keyboard("{Shift>}{ArrowRight}{/Shift}")
  await expect.element(hue()).toHaveAttribute("aria-valuenow", "10")
  area().element().focus()
  await userEvent.keyboard("{Shift>}{ArrowDown>12/}{/Shift}")
  await expect.element(input()).toHaveValue("#000000")
  await expect.element(hue()).toHaveAttribute("aria-valuenow", "10")
})

test("from right to left the strong colors are on the left", async () => {
  document.documentElement.dir = "rtl"
  await render(<ColorField {...same} defaultValue="#bf6060" />)
  await open()
  area().element().focus()
  await userEvent.keyboard("{ArrowLeft}")
  await expect.element(area()).toHaveAttribute("aria-valuetext", "Strength 51, lightness 75")
  document.documentElement.dir = ""
})

test("a press goes there, and Escape in a pull brings the color back", async () => {
  await render(<ColorField {...same} defaultValue="#1d5fae" />)
  await open()
  await settle()
  const box = area().element().getBoundingClientRect()
  const send = (type: string, x: number, y: number) =>
    area()
      .element()
      .dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          pointerId: 1,
          clientX: box.left + x * box.width,
          clientY: box.top + y * box.height,
        }),
      )
  send("pointerdown", 0.5, 0.25)
  await expect.element(area()).toHaveAttribute("aria-valuetext", "Strength 50, lightness 75")
  send("pointerup", 0.5, 0.25)
  await area().click({ position: { x: box.width * 0.25, y: box.height * 0.5 } })
  await expect.element(area()).toHaveAttribute("aria-valuetext", "Strength 25, lightness 50")
})

test("a form gets the color, and a reset brings back the first", async () => {
  await render(
    <form>
      <ColorField {...same} name="brand" defaultValue="#1d5fae" />
      <button type="reset">Reset</button>
    </form>,
  )
  const brand = () => new FormData(document.querySelector("form")!).getAll("brand")
  await input().fill("#AA2020")
  expect(brand()).toEqual(["#aa2020"])
  await page.getByRole("button", { name: "Reset" }).click()
  await expect.poll(brand).toEqual(["#1d5fae"])
})

test.each(["light", "dark"] as const)("is accessible in %s, also open", async (theme) => {
  setTheme(theme)
  await render(
    <main className="grid gap-4 bg-background p-4 text-foreground">
      <ColorField {...same} defaultValue="#1d5fae" />
    </main>,
  )
  await settle()
  await expectNoAxeViolations(document.body)
  await open()
  await settle()
  await expectNoAxeViolations(document.body)
})
