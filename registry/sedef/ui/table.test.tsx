import * as React from "react"
import { afterEach, expect, test } from "vitest"
import { page } from "vitest/browser"
import { render } from "vitest-browser-react"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Button } from "./button"
import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "./table"

function Example({ width = 300, action = false }: { width?: number; action?: boolean }) {
  return (
    <div style={{ width }}>
      <Table>
        <TableCaption>Invoices of 2026</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Customer</TableHead>
            <TableHead>Status</TableHead>
            <TableHead numeric>Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow selected>
            <TableCell>Marmara Seramik</TableCell>
            <TableCell>{action ? <Button size="sm">Pay</Button> : "Paid"}</TableCell>
            <TableCell numeric>1.111,00</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Ege Mermer Sanayi</TableCell>
            <TableCell>Overdue</TableCell>
            <TableCell numeric>8.888,00</TableCell>
          </TableRow>
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={2}>Total</TableCell>
            <TableCell numeric>9.999,00</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  )
}
const box = () => document.querySelector<HTMLElement>("[data-slot=table-container]")!
afterEach(() => page.viewport(1024, 768))

test("a wide table scrolls inside its own focusable region", async () => {
  const screen = await render(<Example width={200} />)
  await expect.element(page.getByRole("region", { name: "Invoices of 2026" })).toBeVisible()
  expect(box().tabIndex).toBe(0)
  expect(box().scrollWidth).toBeGreaterThan(box().clientWidth)
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(1024)
  await screen.rerender(<Example width={700} />)
  await expect.poll(() => box().tabIndex).toBe(-1)
  await expect.element(page.getByRole("region")).not.toBeInTheDocument()
})
test("numeric cells align to the end with equal-width digits", async () => {
  await render(<Example />)
  for (const role of ["columnheader", "cell"] as const) {
    const cell = page.getByRole(role, { name: role === "cell" ? "1.111,00" : "Amount" })
    expect(getComputedStyle(cell.element()).textAlign).toBe("end")
    expect(getComputedStyle(cell.element()).fontVariantNumeric).toBe("tabular-nums")
  }
})
test("rows follow the density of their container", async () => {
  await render(<Example width={700} action />)
  const height = () => page.getByRole("row").nth(1).element().getBoundingClientRect().height
  for (const [density, size] of [
    ["dense", 24],
    ["compact", 28],
    ["cozy", 34],
    ["comfortable", 56],
    ["standard", 44],
  ] as const) {
    document.documentElement.dataset.density = density
    await expect.poll(() => Math.abs(height() - size)).toBeLessThanOrEqual(1)
  }
})
test("a selected row is marked, without an ARIA state that tables do not have", async () => {
  await render(<Example />)
  const [first, second] = [1, 2].map((index) => page.getByRole("row").nth(index))
  await expect.element(first!).toHaveAttribute("data-selected")
  await expect.element(first!).not.toHaveAttribute("aria-selected")
  await expect.element(second!).not.toHaveAttribute("data-selected")
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  const screen = await render(<Example width={200} />)
  await expect.poll(() => box().tabIndex).toBe(0)
  await expectNoAxeViolations(screen.container)
})

test("still finds out that it overflows when the user passes a ref", async () => {
  const ref = React.createRef<HTMLTableElement>()
  await render(
    <div style={{ width: 100 }}>
      <Table ref={ref} aria-label="Invoices">
        <TableBody>
          <TableRow>
            <TableCell>Marmara Seramik Sanayi</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>,
  )
  await expect.element(page.getByRole("region", { name: "Invoices" })).toBeVisible()
  expect(ref.current?.tagName).toBe("TABLE")
})
test("without a name it scrolls by keyboard, but is no region named after all its cells", async () => {
  await render(
    <div style={{ width: 100 }}>
      <Table>
        <TableBody>
          <TableRow>
            <TableCell>Marmara Seramik Sanayi</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>,
  )
  await expect.poll(() => box().tabIndex).toBe(0)
  expect(box().hasAttribute("role") || box().hasAttribute("aria-labelledby")).toBe(false)
})
test("the name of a record is as dark as its other cells", async () => {
  await render(
    <Table aria-label="Members">
      <TableBody>
        <TableRow>
          <TableHead scope="row">Ada</TableHead>
          <TableCell>Editor</TableCell>
        </TableRow>
      </TableBody>
    </Table>,
  )
  const color = (role: "rowheader" | "cell") => getComputedStyle(page.getByRole(role).element()).color
  expect(color("rowheader")).toBe(color("cell"))
})
