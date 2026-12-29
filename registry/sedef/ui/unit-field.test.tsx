import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"

import { type Unit, UnitField, type UnitFieldProps } from "./unit-field"

const count = (one: string, more: string) => (written: string, many: number) => `${written} ${many === 1 ? one : more}`
const units: Unit[] = [
  { value: "piece", name: "Pieces", size: 1, whole: true, say: count("piece", "pieces") },
  { value: "box", name: "Boxes", size: 24, say: count("box", "boxes") },
  { value: "pallet", name: "Pallets", size: 960, say: count("pallet", "pallets") },
]
const labels = { unit: "Unit", split: (name: string) => `${name} cannot be split` }
const field = () => page.getByRole("textbox")

function Order({ first = "box", ...props }: Partial<UnitFieldProps> & { first?: string }) {
  const [unit, setUnit] = React.useState(first)
  return (
    <UnitField label="Amount" units={units} unit={unit} onUnitChange={setUnit} locale="en" labels={labels} {...props} />
  )
}

test("the app gets the amount in the smallest unit, and it is read beneath", async () => {
  const change = vi.fn()
  await render(<Order onValueChange={change} />)
  await expect.element(field()).toHaveAccessibleDescription("1 box = 24 pieces")
  await userEvent.click(field())
  await userEvent.keyboard("1200")
  await expect.element(field()).toHaveValue("1,200")
  expect(change).toHaveBeenLastCalledWith(28800)
  await expect.element(field()).toHaveAccessibleDescription("28,800 pieces")
  await userEvent.clear(field())
  expect(change).toHaveBeenLastCalledWith(null)
})

test("another unit leaves the amount as it is and writes its number anew", async () => {
  const change = vi.fn()
  await render(<Order defaultValue={2000} first="piece" onValueChange={change} />)
  await expect.element(field()).toHaveAccessibleDescription("2 pallets, 3 boxes, and 8 pieces")
  await page.getByRole("radio", { name: "Pallets" }).click()
  await expect.element(field()).toHaveValue("2.0833")
  await expect.element(field()).toHaveAccessibleDescription("2,000 pieces")
  await page.getByRole("radio", { name: "Pieces" }).click()
  await expect.element(field()).toHaveValue("2,000")
  expect(change).not.toHaveBeenCalled()
})

test("an amount below zero is not taken as one above it", async () => {
  const change = vi.fn()
  await render(<Order defaultValue={48} onValueChange={change} />)
  await userEvent.click(field())
  await userEvent.keyboard("{Home}-")
  await expect.element(field()).toHaveValue("-2")
  await expect.element(field()).toHaveAttribute("aria-invalid", "true")
  await expect.poll(() => getComputedStyle(field().element()).color).not.toBe(getComputedStyle(document.body).color)
  await userEvent.tab()
  await expect.element(field()).toHaveValue("-2")
  expect(change).not.toHaveBeenCalled()
  await userEvent.click(field())
  await userEvent.keyboard("{Home}{Delete}{End}4")
  await expect.element(field()).toHaveValue("24")
  await expect.element(field()).not.toHaveAttribute("aria-invalid", "true")
  expect(change).toHaveBeenLastCalledWith(24 * 24)
})

test("arrow keys choose the unit, the other way round from right to left", async () => {
  await render(
    <div dir="rtl">
      <Order defaultValue={48} />
    </div>,
  )
  ;(page.getByRole("radio", { name: "Boxes" }).element() as HTMLElement).focus()
  await userEvent.keyboard("{ArrowRight}")
  await expect.element(page.getByRole("radio", { name: "Pieces" })).toBeChecked()
  await expect.element(page.getByRole("radio", { name: "Pieces" })).toHaveFocus()
  await expect.element(field()).toHaveValue("48")
})

test("what cannot be split is said once somebody leaves, and the nearest amount is offered", async () => {
  const change = vi.fn()
  await render(<Order onValueChange={change} />)
  await userEvent.click(field())
  await userEvent.keyboard("12.3")
  expect(document.querySelector("[data-slot=field-error]")).toBeNull()
  await userEvent.tab()
  await expect.element(page.getByText("Pieces cannot be split")).toBeVisible()
  await page.getByRole("button", { name: "295 pieces" }).click()
  expect(change).toHaveBeenLastCalledWith(295)
  await expect.element(field()).toHaveValue("295")
  await expect.element(field()).toHaveFocus()
  await expect.element(field()).toHaveAccessibleDescription("12 boxes and 7 pieces")
})

test("in Turkish a point from the keypad is a comma", async () => {
  const change = vi.fn()
  const weights: Unit[] = [
    { value: "kg", name: "kg", size: 1, say: (written) => `${written} kg` },
    { value: "t", name: "ton", size: 1000, say: (written) => `${written} ton` },
  ]
  await render(<Order locale="tr" units={weights} first="kg" onValueChange={change} />)
  await userEvent.click(field())
  await userEvent.keyboard("1250.5")
  await expect.element(field()).toHaveValue("1.250,5")
  expect(change).toHaveBeenLastCalledWith(1250.5)
  await expect.element(field()).toHaveAccessibleDescription("1,2505 ton")
})

test("many units are in a menu that says the amount in each", async () => {
  const more = [...units, { value: "truck", name: "Trucks", size: 31680, say: count("truck", "trucks") }]
  await render(<Order units={more} defaultValue={1920} />)
  await page.getByRole("button", { name: "Unit, Boxes" }).click()
  await page.getByRole("menuitemradio", { name: "Pallets 2 pallets" }).click()
  await expect.element(field()).toHaveValue("2")
})

test("a form gets the plain amount", async () => {
  await render(
    <form>
      <Order name="amount" defaultValue={36} />
    </form>,
  )
  await expect.element(field()).toHaveValue("1.5")
  expect([...new FormData(document.querySelector("form")!)]).toEqual([["amount", "36"]])
})

test.each(["light", "dark"] as const)("is accessible in %s", async (theme) => {
  setTheme(theme)
  await render(
    <main className="grid gap-4 bg-background p-4 text-foreground">
      <Order defaultValue={288} />
      <Order label="Back" defaultValue={24.5} />
      <Order label="Left" defaultValue={288} error="Only 4 boxes are left" />
    </main>,
  )
  await settle()
  await expectNoAxeViolations(document.body)
})
