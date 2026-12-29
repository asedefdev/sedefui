import * as React from "react"
import { hydrateRoot } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { beforeEach, expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { type FoundLines, type LineItem, LineItems, type LineItemsLabels, type LineItemsProps } from "./line-items"

const labels: LineItemsLabels = {
  text: "Ne",
  quantity: "Miktar",
  price: "Fiyat",
  discount: "İndirim",
  tax: "KDV",
  otherTax: "Başka KDV",
  amount: "Tutar",
  add: "Yeni satır",
  cell: (column, line) => `${column} ${line}`,
  how: "Enter sıradaki satıra geçer.",
  remove: (text) => `Sil ${text}`,
  removed: (text) => `${text} silindi`,
  undo: "Geri getir",
  pasted: (lines, skipped) => `${lines} geldi, ${skipped} okunamadı`,
  net: "Net",
  discounts: "İndirimler",
  due: (tax, base) => `KDV ${tax}, ${base}`,
  total: "Toplam",
  found: (by, count, from) => `${by} ${from} içinde ${count} satır okudu`,
  waits: (sum) => `${sum} ekler`,
  take: "Al",
  takeAll: (count) => `${count} satırı al`,
  leave: "Bırak",
}
const taxes = [
  { id: "full", name: "%20", rate: 20 },
  { id: "low", name: "%10", rate: 10 },
]
const start: LineItem[] = [
  { id: "a", text: "Pompa", quantity: 2, unit: "adet", price: 10050, tax: "full" },
  { id: "b", text: "Nakliye", quantity: 1, price: 5000, tax: "low" },
]
const onChange = vi.fn<(lines: LineItem[]) => void>()
const onSettle = vi.fn()
beforeEach(() => {
  onChange.mockClear()
  onSettle.mockClear()
})
function Example({
  lines = start,
  read,
  ...props
}: Partial<LineItemsProps> & { lines?: LineItem[]; read?: FoundLines }) {
  const [value, setValue] = React.useState(lines)
  const [found, setFound] = React.useState(read)
  return (
    <div style={{ width: 900 }}>
      <LineItems
        label="Satırlar"
        value={value}
        onValueChange={(next) => {
          onChange(next)
          setValue(next)
        }}
        found={found}
        onSettle={(ids, isTaken) => {
          onSettle(ids, isTaken)
          setFound((now) => now && { ...now, lines: now.lines.filter(({ id }) => !ids.includes(id)) })
        }}
        taxes={taxes}
        currency="TRY"
        locale="tr"
        labels={labels}
        {...props}
      />
    </div>
  )
}
const field = (name: string) => page.getByRole("textbox", { name, exact: true })
const last = () => onChange.mock.lastCall![0]
const focused = () => document.activeElement?.getAttribute("aria-label")
const text = () => document.querySelector("[data-slot=line-items]")!.textContent!

test("sums follow while somebody types", async () => {
  await render(<Example />)
  expect(text()).toContain("₺296,20")
  await field("Fiyat 2").click()
  await userEvent.keyboard("1.200,5")
  expect(last()[1]!.price).toBe(120050)
  // 201,00 and 1.200,50, with 40,20 and 120,05 of tax.
  expect(text()).toContain("₺1.561,75")
})
test("an empty line waits, becomes a line with the first letter, and Enter goes back to where the line began", async () => {
  await render(<Example />)
  await field("Ne 3").click()
  await userEvent.keyboard("Montaj{Tab}3 saat{Tab}85")
  expect(last()[2]).toMatchObject({ text: "Montaj", quantity: 3, unit: "saat", price: 8500, tax: "low" })
  await expect.element(field("Miktar 3")).toHaveValue("3 saat")
  await userEvent.keyboard("{Enter}")
  expect(focused()).toBe("Ne 4")
  // Nothing was written in it, so it is no line.
  expect(last()).toHaveLength(3)
})
test("the arrow keys go from field to field, and inside a text they move the cursor", async () => {
  await render(<Example />)
  await field("Ne 1").click()
  await userEvent.keyboard("{ArrowRight}")
  expect(focused()).toBe("Miktar 1")
  await userEvent.keyboard("{ArrowDown}{ArrowLeft}")
  expect(focused()).toBe("Ne 2")
  await userEvent.keyboard("{End}{ArrowLeft}")
  expect(focused()).toBe("Ne 2")
  await userEvent.keyboard("{ArrowRight}{ArrowRight}")
  expect(focused()).toBe("Miktar 2")
})
test("right to left, the arrow keys follow the eye", async () => {
  await render(
    <div dir="rtl">
      <Example />
    </div>,
  )
  await field("Ne 1").click()
  await userEvent.keyboard("{ArrowLeft}")
  expect(focused()).toBe("Miktar 1")
})
test("Escape brings a value back", async () => {
  await render(<Example />)
  await field("Fiyat 1").click()
  await userEvent.keyboard("9{Escape}")
  expect(last()[0]!.price).toBe(10050)
  await expect.element(field("Fiyat 1")).toHaveValue("100,50")
})
test("what cannot be a price or a discount stays, is marked, and changes nothing", async () => {
  await render(<Example hasDiscounts />)
  await field("Fiyat 1").click()
  await userEvent.keyboard("yok")
  await expect.element(field("Fiyat 1")).toHaveValue("yok")
  await expect.element(field("Fiyat 1")).toHaveAttribute("aria-invalid", "true")
  await field("İndirim 1").click()
  await userEvent.keyboard("-5")
  await expect.element(field("İndirim 1")).toHaveAttribute("aria-invalid", "true")
  expect(onChange).not.toHaveBeenCalled()
  expect(text()).toContain("₺296,20")
  // An empty price is a line without one, and that is said by the app.
  await field("Fiyat 1").click()
  await userEvent.keyboard("{Backspace}")
  expect(last()[0]!.price).toBeNull()
  await expect.element(field("Fiyat 1")).not.toHaveAttribute("aria-invalid", "true")
})
test("a discount is shown as exactly as it counts, so that Escape brings back the same one", async () => {
  await render(<Example hasDiscounts lines={[{ ...start[0]!, discount: 12.345 }]} />)
  await expect.element(field("İndirim 1")).toHaveValue("%12,345")
  await field("İndirim 1").click()
  await userEvent.keyboard("9{Escape}")
  expect(last()[0]!.discount).toBe(12.345)
})
test("lines come in from a spreadsheet, and what could not be read is said", async () => {
  await render(<Example hasDiscounts />)
  await field("Ne 3").click()
  const data = new DataTransfer()
  data.setData("text/plain", "Kalem\tAdet\tFiyat\nConta\t6\t48,50\t%10\t%10\nVinç\t1\tbelli değil\n")
  document.activeElement!.dispatchEvent(
    new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }),
  )
  await expect.element(page.getByText("2 geldi, 1 okunamadı")).toBeInTheDocument()
  expect(last()).toHaveLength(4)
  expect(last()[2]).toMatchObject({ text: "Conta", quantity: 6, price: 4850, discount: 10, tax: "low" })
  expect(last()[3]).toMatchObject({ text: "Vinç", price: null })
  expect(focused()).toBe("Ne 3")
})
test("a line is moved and removed by keys, and comes back", async () => {
  await render(<Example />)
  await field("Ne 1").click()
  await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}")
  expect(last().map(({ id }) => id)).toEqual(["b", "a"])
  await expect.poll(focused).toBe("Ne 2")
  await userEvent.keyboard("{Control>}{Shift>}{Backspace}{/Shift}{/Control}")
  expect(last().map(({ id }) => id)).toEqual(["b"])
  await page.getByRole("button", { name: "Geri getir" }).click()
  expect(last().map(({ id }) => id)).toEqual(["b", "a"])
})
test("a line from which everything was taken away is gone when it is left", async () => {
  await render(<Example lines={[{ id: "x", text: "A", quantity: null, price: null }, ...start]} />)
  await field("Ne 1").click()
  await userEvent.keyboard("{Backspace}{ArrowDown}")
  expect(last().map(({ id }) => id)).toEqual(["a", "b"])
  expect(focused()).toBe("Ne 1")
})
test("a tax is chosen by typing, or from the list", async () => {
  await render(<Example />)
  document.querySelector<HTMLElement>("[data-cell=tax]")!.focus()
  await userEvent.keyboard("1")
  expect(last()[0]!.tax).toBe("low")
  await page.getByRole("button", { name: "KDV 1: %10" }).click()
  await page.getByRole("menuitem", { name: "%20" }).click()
  expect(last()[0]!.tax).toBe("full")
})
test("a tax that all lines share has no column, until one line needs another", async () => {
  const same = start.map((line) => ({ ...line, tax: "full" }))
  await render(<Example lines={same} />)
  const column = page.getByRole("columnheader", { name: "KDV" })
  await expect.element(column).toHaveAttribute("inert")
  expect(text()).toContain("KDV %20")
  await field("Fiyat 1").click()
  await userEvent.keyboard("{ArrowRight}")
  expect(focused()).toBe("Fiyat 1")
  await page.getByRole("button", { name: "Başka KDV" }).click()
  await expect.element(column).not.toHaveAttribute("inert")
  // It goes to the line in which somebody was last.
  await expect.poll(focused).toBe("KDV 1: %20")
  await userEvent.keyboard("1")
  expect(last()[0]!.tax).toBe("low")
  await userEvent.keyboard("2")
  // Nothing goes away under the hand. It does when the lines are left.
  await expect.element(column).not.toHaveAttribute("inert")
  ;(document.activeElement as HTMLElement).blur()
  await expect.element(column).toHaveAttribute("inert")
})
test.each(["ltr", "rtl"])("on a phone every number is whole, also with its unit, in %s", async (dir) => {
  const lines = [{ id: "a", text: "Rulman", quantity: 1250, unit: "adet", price: 9200000, discount: 10, tax: "full" }]
  for (const [hasDiscounts, more] of [
    [true, [{ ...lines[0]!, id: "b", tax: "low" }]],
    [true, []],
    [false, []],
  ] as const) {
    const { unmount } = await render(
      <div dir={dir} style={{ width: 326 }}>
        <LineItems
          label="Dar"
          value={[...lines, ...more]}
          onValueChange={onChange}
          hasDiscounts={hasDiscounts}
          taxes={taxes}
          currency="TRY"
          locale="tr"
          labels={labels}
        />
      </div>,
    )
    await settle()
    const cells = [...document.querySelectorAll<HTMLElement>("[data-line=a] [data-cell]")]
    for (const cell of cells) expect(cell.scrollWidth, cell.dataset.cell).toBeLessThanOrEqual(cell.clientWidth)
    const bed = page.getByRole("table").element().getBoundingClientRect()
    const boxes = cells.map((cell) => cell.getBoundingClientRect())
    for (const box of boxes) {
      expect(box.left).toBeGreaterThanOrEqual(bed.left)
      expect(box.right).toBeLessThanOrEqual(bed.right)
    }
    await unmount()
  }
})
test("what an agent has read counts only once a person has taken it in, and a doubt by itself", async () => {
  const read: FoundLines = {
    by: "Defter",
    from: "teklif.pdf",
    lines: [
      { id: "c", text: "Conta", quantity: 6, price: 1000, tax: "low" },
      { id: "d", text: "Vinç", quantity: 1, price: 2000, tax: "low", doubt: "Fiyat silik" },
    ],
  }
  await render(<Example read={read} />)
  expect(text()).toContain("₺296,20")
  await page.getByRole("button", { name: "1 satırı al" }).click()
  expect(onSettle).toHaveBeenLastCalledWith(["c"], true)
  expect(last().map(({ id }) => id)).toEqual(["a", "b", "c"])
  await page.getByRole("button", { name: "Al: Vinç" }).click()
  expect(last()[3]).toEqual({ id: "d", text: "Vinç", quantity: 1, price: 2000, tax: "low" })
})
test("without a right to write, there is nothing to press", async () => {
  await render(<Example disabled />)
  await expect.element(field("Ne 2")).toHaveAttribute("readonly")
  expect(page.getByRole("button").elements()).toHaveLength(0)
  expect(field("Ne 3").elements()).toHaveLength(0)
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  const screen = await render(
    <Example hasDiscounts read={{ by: "D", from: "t.pdf", lines: [{ ...start[0]!, id: "z", doubt: "Silik" }] }} />,
  )
  await field("Ne 1").click()
  await settle()
  await expectNoAxeViolations(screen.container)
})

test("the page of the server is taken over as it is, and the next line still has an id of its own", async ({
  onTestFinished,
}) => {
  const place = document.body.appendChild(document.createElement("div"))
  place.innerHTML = renderToString(<Example />)
  const row = place.querySelectorAll("[data-line]")[2]
  const wrong = vi.fn()
  const root = hydrateRoot(place, <Example />, { onRecoverableError: wrong })
  const error = vi.spyOn(console, "error")
  onTestFinished(() => {
    error.mockRestore()
    root.unmount()
    place.remove()
  })
  await expect.poll(() => place.querySelectorAll("[data-line]")[2]?.getAttribute("data-line")).toMatch(/^line-/)
  expect(place.querySelectorAll("[data-line]")[2]).toBe(row)
  expect(wrong).not.toHaveBeenCalled()
  expect(error).not.toHaveBeenCalled()
})
test("no column leaves the bed, however narrow the wide form is", async () => {
  await render(
    <div style={{ width: 673 }}>
      <LineItems
        value={start}
        onValueChange={onChange}
        hasDiscounts
        taxes={taxes}
        currency="TRY"
        locale="tr"
        label="Dar"
        labels={labels}
      />
    </div>,
  )
  const whole = document.querySelector("[data-slot=line-items]")!
  await expect.poll(() => whole.scrollWidth - whole.clientWidth).toBeLessThanOrEqual(0)
})
