import * as React from "react"
import { DirectionProvider } from "@base-ui/react/direction-provider"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { type Indicator, Indicators } from "./indicators"

const lira = (value: number) => `${Math.round(value)} lira`
const make = (revenue = 1200): Indicator[] => [
  { id: "revenue", label: "Ciro", value: revenue, format: lira, change: { direction: "up", text: "%15 fazla" } },
  { id: "orders", label: "Sipariş", value: 42, format: String, change: { direction: "same", text: "Aynı" } },
  { id: "average", label: "Ortalama", value: 28, format: String, change: { direction: "down", text: "%2 az" } },
  {
    id: "returns",
    label: "İade",
    value: 6,
    format: String,
    change: { direction: "up", text: "%1 fazla" },
    alert: "Sınırın üstünde",
  },
]
function Example({
  dir,
  width = "56rem",
  onChange = () => {},
  count = 4,
}: {
  dir?: "rtl"
  width?: string
  onChange?: (id: string) => void
  count?: number
}) {
  const [value, setValue] = React.useState("revenue")
  return (
    <DirectionProvider direction={dir ?? "ltr"}>
      <div dir={dir} style={{ width }}>
        <Indicators
          label="Grafik neyi göstersin?"
          items={make().slice(0, count)}
          value={value}
          onValueChange={(id) => {
            setValue(id)
            onChange(id)
          }}
        />
      </div>
    </DirectionProvider>
  )
}
const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot=${name}]`)!
const radio = (name: RegExp) => page.getByRole("radio", { name })

/** Whether the plate covers just this one. */
function expectPlateOn(name: RegExp) {
  const [plate, one] = [slot("indicators-plate").getBoundingClientRect(), radio(name).element().getBoundingClientRect()]
  for (const side of ["left", "top", "width", "height"] as const)
    expect(Math.abs(plate[side] - one[side]), `${name} ${side}`).toBeLessThan(1.5)
}

test.each([
  ["56rem", undefined],
  ["40rem", undefined],
  ["20rem", undefined],
  ["56rem", "rtl"],
  ["20rem", "rtl"],
] as const)("the plate lies on the chosen one, %s wide, dir=%s", async (width, dir) => {
  const onChange = vi.fn()
  await render(<Example width={width} dir={dir} onChange={onChange} />)
  await settle()
  expectPlateOn(/Ciro/)
  const height = slot("indicators").offsetHeight
  for (const name of [/İade/, /Sipariş/, /Ortalama/]) {
    await radio(name).click()
    await settle()
    expectPlateOn(name)
  }
  expect(onChange.mock.calls).toEqual([["returns"], ["orders"], ["average"]])
  expect(slot("indicators").offsetHeight).toBe(height)
})
test("the arrow keys go through them, and Tab reaches them once", async () => {
  await render(
    <>
      <Example />
      <button>Sonra</button>
    </>,
  )
  await userEvent.keyboard("{Tab}")
  await expect.element(radio(/Ciro/)).toHaveFocus()
  await userEvent.keyboard("{ArrowRight}")
  await expect.element(radio(/Sipariş/)).toBeChecked()
  await userEvent.keyboard("{Tab}")
  await expect.element(page.getByRole("button", { name: "Sonra" })).toHaveFocus()
})
test("a number rolls to its new value, and screen readers get it at once", async () => {
  const view = await render(<Indicators label="Satış" items={make(1000)} />)
  await view.rerender(<Indicators label="Satış" items={make(2000)} />)
  expect(slot("rolling-number").textContent).toBe("2000 lira")
  expect(document.querySelector(".rolling")!.childElementCount).toBe(1)
  await expect.poll(() => document.querySelector(".rolling")).toBeNull()
})
test("an alert stands in the place of the change", async () => {
  await render(<Example />)
  await expect.element(page.getByText("Sınırın üstünde")).toBeVisible()
  await expect.element(page.getByText("%1 fazla")).not.toBeInTheDocument()
})
test("without a choice it is a list, with no plate", async () => {
  await render(<Indicators label="Satış" items={make()} />)
  expect(page.getByRole("listitem").elements()).toHaveLength(4)
  expect(slot("indicators-plate")).toBeNull()
  await expect.element(page.getByRole("radio")).not.toBeInTheDocument()
})
test.each(["light", "dark"])("has no accessibility violations in %s", async (theme) => {
  setTheme(theme)
  await render(
    <>
      <Example />
      <Indicators label="Satış" items={make()} />
    </>,
  )
  await settle()
  await expectNoAxeViolations(document.body)
})
