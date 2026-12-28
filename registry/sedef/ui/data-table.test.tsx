import * as React from "react"
import { beforeEach, expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { readTableView, type TableSelection, type TableView } from "../lib/table-view"
import { Button } from "./button"
import {
  DataTable,
  type DataTableColumn,
  DataTableColumns,
  type DataTableLabels,
  type DataTableProps,
  DataTableSelectionBar,
  DataTableToolbar,
} from "./data-table"

interface Customer {
  id: string
  name: string
  city: string | null
  amount: number
}
const customers = (count: number, from = 1): Customer[] =>
  Array.from({ length: count }, (_, index) => ({
    id: `c${from + index}`,
    name: `Müşteri ${from + index}`,
    city: "İzmir",
    amount: (from + index) * 10,
  }))
const columns: DataTableColumn<Customer>[] = [
  { id: "name", header: "Ad", cell: ({ name }) => name, sortBy: ({ name }) => name, alwaysShown: true },
  { id: "city", header: "Şehir", cell: ({ city }) => city ?? "–", sortBy: ({ city }) => city },
  { id: "amount", header: "Tutar", cell: ({ amount }) => amount, sortBy: ({ amount }) => amount, numeric: true },
  { id: "note", header: "Not", cell: () => "yok" },
]
const labels: DataTableLabels = {
  columns: "Sütunlar",
  move: (column) => `${column} sütununu taşı`,
  moveHelp: "Almak için Enter, taşımak için ok tuşları, bırakmak için Enter. Escape geri koyar.",
  moved: (column, position, count) => `${column}: ${position} / ${count}`,
  select: "Seç",
  selectPage: "Sayfayı seç",
  selected: (count) => `${count} seçili`,
  selectAll: (count) => `Uyan ${count} kaydın hepsini seç`,
  clear: "Seçimi bırak",
  pageSize: "Sayfa boyu",
  range: (from, to, total) => `${total} kayıttan ${from}–${to}`,
  pages: "Sayfalar",
  previous: "Önceki",
  next: "Sonraki",
  loading: "Yükleniyor",
  error: "Kayıtlar alınamadı",
  retry: "Yeniden dene",
}
const ids = columns.map(({ id }) => id)
let seen: { view: TableView<string>; page: number; selection: TableSelection<string> }

type ExampleProps = Partial<Omit<DataTableProps<Customer, string>, "view" | "page" | "selection">> & {
  start?: Partial<TableView<string>>
  startPage?: number
  startSelection?: TableSelection<string>
  plain?: true
  filter?: string | null
}
function Example({
  start,
  startPage = 1,
  startSelection = { kind: "records", ids: [] },
  filter,
  plain,
  records = customers(60),
  ...props
}: ExampleProps) {
  const [view, setView] = React.useState(() => ({ ...readTableView<string>(null, ids), ...start }))
  const [shown, setShown] = React.useState(startPage)
  const [selection, setSelection] = React.useState(startSelection)
  const now = filter === undefined ? view : { ...view, filter }
  React.useEffect(() => {
    seen = { view: now, page: shown, selection }
  })
  return (
    <DataTable
      columns={columns}
      records={records}
      recordId={({ id }) => id}
      view={now}
      onViewChange={setView}
      page={shown}
      onPageChange={setShown}
      {...(!plain && { selection, onSelectionChange: setSelection })}
      empty="Henüz müşteri yok"
      noMatch="Uyan müşteri yok"
      labels={labels}
      locale="tr"
      aria-label="Müşteriler"
      {...props}
    >
      <DataTableToolbar>
        <input aria-label="Ara" />
      </DataTableToolbar>
      <DataTableColumns />
      <DataTableSelectionBar>
        <Button size="sm">Vade değiştir</Button>
      </DataTableSelectionBar>
    </DataTable>
  )
}
const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot=${name}]`)!
const rows = () => [...document.querySelectorAll<HTMLElement>("tbody tr")]
const names = () =>
  rows().map((row) => row.querySelector("[data-slot=table-cell]:not(:has([role=checkbox]))")!.textContent)
const heads = () =>
  [...document.querySelectorAll("thead th")]
    .map((head) => head.textContent)
    .filter((text) => text && !text.includes("Sayfayı"))
const button = (name: string | RegExp) => page.getByRole("button", { name, exact: typeof name === "string" })
const box = (name: string) => page.getByRole("checkbox", { name, exact: true })
const sortOf = (index: number) => document.querySelectorAll("thead th:has(button)")[index]!.getAttribute("aria-sort")

beforeEach(() => page.viewport(1000, 800))

test("a header sorts ascending, descending, then not at all, and says so with aria-sort", async () => {
  await render(<Example records={customers(3)} start={{ sorting: [] }} />)
  await button("Tutar").click()
  expect(sortOf(2)).toBe("ascending")
  await button("Tutar").click()
  expect(sortOf(2)).toBe("descending")
  expect(names()).toEqual(["Müşteri 3", "Müşteri 2", "Müşteri 1"])
  expect(seen.view.sorting).toEqual([{ column: "amount", direction: "desc" }])
  await button("Tutar").click()
  expect(sortOf(2)).toBeNull()
  expect(names()).toEqual(["Müşteri 1", "Müşteri 2", "Müşteri 3"])
  expect(document.querySelectorAll("thead th button")).toHaveLength(3)
})
test("sorts Turkish text by locale, and puts empty values last in both directions", async () => {
  const cities = ["Ömer", null, "İnci", "Çiçek", "Işık", "Can"].map((city, index) => ({
    id: String(index),
    name: city ?? "boş",
    city,
    amount: 1,
  }))
  await render(<Example records={cities} />)
  await button("Şehir").click()
  expect(names()).toEqual(["Can", "Çiçek", "Işık", "İnci", "Ömer", "boş"])
  await button("Şehir").click()
  expect(names()).toEqual(["Ömer", "İnci", "Işık", "Çiçek", "Can", "boş"])
})
test("with total, it sorts nothing itself and only reports the new view", async () => {
  await render(<Example records={customers(25).reverse()} total={1248} />)
  await button("Tutar").click()
  expect(seen.view.sorting).toEqual([{ column: "amount", direction: "asc" }])
  expect(names()[0]).toBe("Müşteri 25")
  await expect.element(page.getByText("1.248 kayıttan 1–25")).toBeVisible()
  await button("Sonraki").click()
  expect(seen.page).toBe(2)
  await expect.element(page.getByText("1.248 kayıttan 26–50")).toBeVisible()
  expect(document.querySelector("table")!.getAttribute("aria-rowcount")).toBe("1249")
  expect(rows()[0]!.getAttribute("aria-rowindex")).toBe("27")
})
test("a new sort, filter or page size returns to the first page", async () => {
  const screen = await render(<Example startPage={2} />)
  expect(names()[0]).toBe("Müşteri 26")
  await button("Ad").click()
  await vi.waitFor(() => expect(seen.page).toBe(1))
  await button("Sonraki").click()
  await vi.waitFor(() => expect(seen.page).toBe(2))
  await screen.rerender(<Example filter="a" />)
  await vi.waitFor(() => expect(seen.page).toBe(1))
  await button("Sonraki").click()
  await page.getByRole("combobox", { name: "Sayfa boyu" }).click()
  await settle()
  await page.getByRole("option", { name: "50" }).click()
  await vi.waitFor(() => expect(seen).toMatchObject({ page: 1, view: { pageSize: 50 } }))
  expect(rows()).toHaveLength(50)
})
test("a page that is asked for at the start stays", async () => {
  const onPageChange = vi.fn()
  await render(
    <Example
      startPage={2}
      onPageChange={onPageChange}
      start={{ sorting: [{ column: "name", direction: "asc" }], filter: "a" }}
    />,
  )
  await settle()
  expect(onPageChange).not.toHaveBeenCalled()
})
test("selecting the page offers to select all that match", async () => {
  await render(<Example start={{ filter: "izmir" }} />)
  await box("Seç Müşteri 1").click()
  await expect.element(box("Sayfayı seç")).toHaveAttribute("aria-checked", "mixed")
  expect(button("Uyan 60 kaydın hepsini seç").element().closest("[inert]")).not.toBeNull()
  await box("Sayfayı seç").click()
  await expect.element(page.getByText("25 seçili")).toBeVisible()
  await button("Uyan 60 kaydın hepsini seç").click()
  expect(seen.selection).toEqual({ kind: "matching", filter: "izmir", except: [] })
  await expect.element(page.getByText("60 seçili")).toBeVisible()
  await box("Seç Müşteri 2").click()
  expect(seen.selection).toEqual({ kind: "matching", filter: "izmir", except: ["c2"] })
  await expect.element(page.getByText("59 seçili")).toBeVisible()
  await button("Seçimi bırak").click()
  expect(seen.selection).toEqual({ kind: "records", ids: [] })
  await expect.element(box("Sayfayı seç")).toHaveFocus()
})
test('a changed filter drops "all that match"', async () => {
  const screen = await render(<Example filter="a" startSelection={{ kind: "matching", filter: "a", except: [] }} />)
  await expect.element(page.getByText("60 seçili")).toBeVisible()
  await screen.rerender(<Example filter="b" />)
  await vi.waitFor(() => expect(seen.selection).toEqual({ kind: "records", ids: [] }))
})
test("the selection bar rises over the footer, moves nothing, and leaves the page buttons and the columns in reach", async () => {
  await render(<Example />)
  await settle()
  const places = () =>
    [rows()[0]!, slot("data-table"), slot("pagination"), slot("data-table-columns-trigger")].map((element) =>
      JSON.stringify(element.getBoundingClientRect()),
    )
  const before = places()
  expect(slot("data-table-selection-bar").inert).toBe(true)
  await box("Seç Müşteri 1").click()
  await page.getByRole("textbox", { name: "Ara" }).hover()
  await settle()
  expect(places()).toEqual(before)
  expect(slot("data-table-selection-bar").inert).toBe(false)
  expect(slot("data-table-columns-trigger").closest("[inert]")).toBeNull()
  await button("Sonraki").click()
  await expect.element(page.getByText("1 seçili")).toBeVisible()
  expect(names()[0]).toBe("Müşteri 26")
})
test("the selection bar stays in sight while a long page scrolls", async () => {
  await page.viewport(1000, 500)
  await render(<Example startSelection={{ kind: "records", ids: ["c1"] }} />)
  await settle()
  expect(slot("data-table").getBoundingClientRect().bottom).toBeGreaterThan(500)
  expect(slot("data-table-selection-bar").getBoundingClientRect().bottom).toBeLessThanOrEqual(500)
})
test("the footer never rises over the column names, however little of the table is in sight", async () => {
  await page.viewport(1000, 300)
  await render(
    <div style={{ paddingTop: 220 }}>
      <Example />
    </div>,
  )
  await settle()
  expect(slot("data-table-footer").getBoundingClientRect().top).toBeGreaterThan(
    document.querySelector("thead")!.getBoundingClientRect().bottom,
  )
})
test("the keyboard goes from the head of the table straight to the selection bar, past the records", async () => {
  await render(<Example />)
  const jump = () => slot("data-table-jump")
  expect(jump().closest("[inert]")).not.toBeNull()
  const all = box("Sayfayı seç").element() as HTMLElement
  all.focus()
  await userEvent.keyboard(" ")
  await expect.element(page.getByText("25 seçili").last()).toBeVisible()
  const before = JSON.stringify(rows()[0]!.getBoundingClientRect())
  await userEvent.keyboard("{Shift>}{Tab}{/Shift}")
  expect(document.activeElement).toBe(jump())
  await settle()
  expect(getComputedStyle(jump()).opacity).toBe("1")
  expect(JSON.stringify(rows()[0]!.getBoundingClientRect())).toBe(before)
  await userEvent.keyboard("{Enter}")
  expect(document.activeElement).toBe(slot("data-table-selection-bar"))
  await userEvent.keyboard("{Tab}")
  expect(document.activeElement?.closest("[data-slot=data-table-selection-bar]")).not.toBeNull()
})
test("with Shift, everything between the last two is selected, or no longer", async () => {
  await render(<Example />)
  await box("Seç Müşteri 2").click()
  await box("Seç Müşteri 5").click({ modifiers: ["Shift"] })
  expect(seen.selection).toEqual({ kind: "records", ids: ["c2", "c3", "c4", "c5"] })
  await box("Seç Müşteri 3").click({ modifiers: ["Shift"] })
  expect(seen.selection).toEqual({ kind: "records", ids: ["c2"] })
  await button("Sonraki").click()
  await box("Seç Müşteri 28").click({ modifiers: ["Shift"] })
  expect(seen.selection).toEqual({ kind: "records", ids: ["c2", "c28"] })
})
test("the filter stays in reach while records are selected", async () => {
  await render(<Example />)
  await page.getByRole("textbox", { name: "Ara" }).click()
  await userEvent.keyboard("iz")
  await box("Seç Müşteri 1").click()
  await page.getByRole("textbox", { name: "Ara" }).click()
  await userEvent.keyboard("mir")
  await expect.element(page.getByRole("textbox", { name: "Ara" })).toHaveValue("izmir")
  expect(seen.selection).toEqual({ kind: "records", ids: ["c1"] })
})
test.each([1000, 600, 320])(
  "everything fits, and the selection bar covers neither records nor page buttons at %ipx",
  async (width) => {
    await render(
      <div style={{ width }}>
        <Example startSelection={{ kind: "records", ids: customers(25).map(({ id }) => id) }} />
      </div>,
    )
    await settle()
    const table = slot("data-table").getBoundingClientRect()
    const bar = slot("data-table-selection-bar").getBoundingClientRect()
    const pages = slot("pagination").getBoundingClientRect()
    expect(slot("data-table-toolbar").getBoundingClientRect().right).toBeLessThanOrEqual(
      slot("data-table-columns-trigger").getBoundingClientRect().left,
    )
    expect(slot("data-table-columns-trigger").getBoundingClientRect().right).toBeLessThanOrEqual(table.right)
    expect([bar.left >= table.left, bar.right <= table.right]).toEqual([true, true])
    expect(bar.right <= pages.left || bar.bottom <= pages.top).toBe(true)
    window.scrollTo(0, document.documentElement.scrollHeight)
    expect(slot("data-table-selection-bar").getBoundingClientRect().top).toBeGreaterThanOrEqual(
      rows().at(-1)!.getBoundingClientRect().bottom,
    )
  },
)
test("while new records are on their way, it does not offer to select all of them", async () => {
  const every = customers(25).map(({ id }) => id)
  const screen = await render(
    <Example
      records={customers(25)}
      total={1248}
      startSelection={{ kind: "records", ids: every }}
      state="refreshing"
    />,
  )
  expect(button("Uyan 1.248 kaydın hepsini seç").element().closest("[inert]")).not.toBeNull()
  await screen.rerender(<Example records={customers(25)} total={1248} state="ready" />)
  expect(button("Uyan 1.248 kaydın hepsini seç").element().closest("[inert]")).toBeNull()
})
const handle = (column: string) => button(`${column} sütununu taşı`)
const order = () => seen.view.columns.map(({ id }) => id)
const openColumns = async () => {
  await button("Sütunlar").click()
  await settle()
}
test("columns can be hidden, and moved with the keyboard; focus stays on the moved column", async () => {
  await render(<Example records={customers(3)} />)
  await openColumns()
  await expect.element(box("Ad")).toHaveAttribute("aria-disabled", "true")
  await box("Şehir").click()
  expect(heads()).toEqual(["Ad", "Tutar", "Not"])
  const amount = handle("Tutar")
  expect(amount.element().getAttribute("aria-describedby")).toBeTruthy()
  ;(amount.element() as HTMLElement).focus()
  await userEvent.keyboard("{ArrowUp}")
  expect(order()).toEqual(["name", "city", "amount", "note"])
  await userEvent.keyboard("{Enter}")
  await expect.element(amount).toHaveAttribute("aria-pressed", "true")
  await userEvent.keyboard("{ArrowUp}")
  await expect.element(amount).toHaveFocus()
  await expect.element(page.getByText("Tutar: 2 / 4")).toBeInTheDocument()
  await userEvent.keyboard("{ArrowUp}{ArrowUp}")
  await expect.element(amount).toHaveFocus()
  expect(heads()).toEqual(["Tutar", "Ad", "Not"])
  await userEvent.keyboard("{ArrowDown}")
  await expect.element(amount).toHaveFocus()
  await userEvent.keyboard("{Enter}")
  await expect.element(amount).toHaveAttribute("aria-pressed", "false")
  expect(seen.view.columns).toEqual([{ id: "name" }, { id: "amount" }, { id: "city", hidden: true }, { id: "note" }])
})
test("Escape puts a picked up column back, and the list stays open", async () => {
  await render(<Example records={customers(3)} />)
  await openColumns()
  ;(handle("Ad").element() as HTMLElement).focus()
  await userEvent.keyboard("{Enter}{ArrowDown}{ArrowDown}")
  expect(order()).toEqual(["city", "amount", "name", "note"])
  await userEvent.keyboard("{Escape}")
  expect(order()).toEqual(["name", "city", "amount", "note"])
  await settle()
  await expect.element(handle("Ad")).toBeVisible()
  await expect.element(handle("Ad")).toHaveAttribute("aria-pressed", "false")
})
test("a column can also be moved by two clicks, without dragging", async () => {
  await render(<Example records={customers(3)} />)
  await openColumns()
  await handle("Not").click()
  await handle("Şehir").click()
  expect(order()).toEqual(["name", "note", "city", "amount"])
  await expect.element(handle("Not")).toHaveAttribute("aria-pressed", "false")
})
test("a column is dragged to its place in the list, and dropping it does not switch it off", async () => {
  await render(<Example records={customers(3)} />)
  await openColumns()
  await userEvent.dragAndDrop(handle("Not"), handle("Ad"))
  await expect.poll(order).toEqual(["note", "name", "city", "amount"])
  await settle()
  await userEvent.dragAndDrop(
    page.getByText("Not", { exact: true }).last(),
    page.getByText("Tutar", { exact: true }).last(),
  )
  await expect.poll(order).toEqual(["name", "city", "amount", "note"])
  await expect.element(box("Not")).toBeChecked()
  await settle()
  for (const row of document.querySelectorAll<HTMLElement>("[data-row]"))
    expect([row.style.translate, row.dataset.dragging]).toEqual(["", undefined])
})
test("a column is dragged by its head; a click still sorts, and a drag does not", async () => {
  await render(<Example records={customers(3)} />)
  await settle()
  await userEvent.dragAndDrop(button("Tutar"), button("Ad"))
  await expect.poll(heads).toEqual(["Tutar", "Ad", "Şehir", "Not"])
  expect(seen.view.sorting).toEqual([])
  await settle()
  await button("Tutar").click()
  expect(seen.view.sorting).toEqual([{ column: "amount", direction: "asc" }])
  expect(heads()).toEqual(["Tutar", "Ad", "Şehir", "Not"])
})
test("while a column is dragged, its cells go along, the others make room, and Escape puts everything back", async () => {
  await render(<Example records={customers(3)} />)
  await settle()
  const cells = (id: string) => [...document.querySelectorAll<HTMLElement>(`[data-column=${id}]`)]
  const { left, top, width, height } = cells("name")[0]!.getBoundingClientRect()
  const fire = (type: string, x: number) =>
    button("Ad")
      .element()
      .dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          cancelable: true,
          pointerId: 1,
          pointerType: "mouse",
          button: 0,
          clientX: x,
          clientY: top + height / 2,
        }),
      )
  fire("pointerdown", left + 20)
  fire("pointermove", left + 22)
  expect(cells("name")[0]!.dataset.dragging).toBeUndefined()
  fire("pointermove", left + 20 + width)
  expect(new Set(cells("name").map((cell) => cell.style.translate)).size).toBe(1)
  expect(parseFloat(cells("name")[2]!.style.translate)).toBeCloseTo(width, 0)
  expect(parseFloat(cells("city")[1]!.style.translate)).toBeCloseTo(-width, 0)
  await userEvent.keyboard("{Escape}")
  fire("pointerup", left + 20 + width)
  await settle()
  expect(heads()).toEqual(["Ad", "Şehir", "Tutar", "Not"])
  expect(order()).toEqual(["name", "city", "amount", "note"])
  for (const cell of document.querySelectorAll<HTMLElement>("[data-column]"))
    expect([cell.style.translate, cell.dataset.dragging]).toEqual(["", undefined])
})
/** Drives a drag by hand, to look at every step of it. */
function press(target: Element, at: { x: number; y: number }) {
  const fire = (type: string, x: number, y: number) =>
    target.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        pointerId: 1,
        pointerType: "mouse",
        button: 0,
        clientX: x,
        clientY: y,
      }),
    )
  fire("pointerdown", at.x, at.y)
  return {
    to: (x: number, y: number) => fire("pointermove", at.x + x, at.y + y),
    drop: (x: number, y: number) => fire("pointerup", at.x + x, at.y + y),
  }
}
const frame = () => new Promise(requestAnimationFrame)
const middleOf = (element: Element) => {
  const { x, y, width, height } = element.getBoundingClientRect()
  return { x: x + width / 2, y: y + height / 2 }
}
const tops = () =>
  Object.fromEntries(
    [...document.querySelectorAll<HTMLElement>("[data-row]")].map((row) => [
      row.dataset.row!,
      row.getBoundingClientRect().top,
    ]),
  )
test("in the list, a dragged column is under the pointer at every moment", async () => {
  await render(<Example records={customers(3)} />)
  await openColumns()
  const start = tops().note!
  const drag = press(handle("Not").element(), middleOf(handle("Not").element()))
  for (const by of [-5, -12, -30, -58, -80, -41, -90]) {
    drag.to(0, by)
    expect(tops().note! - start).toBeCloseTo(by, 0)
    await frame()
    expect(tops().note! - start).toBeCloseTo(by, 0)
  }
  drag.drop(0, -90)
})
test("a dropped column goes on from where it was dropped, and so do the others", async () => {
  await render(<Example records={customers(3)} />)
  await openColumns()
  const first = tops()
  const drag = press(handle("Not").element(), middleOf(handle("Not").element()))
  drag.to(0, -10)
  drag.to(0, -88)
  await settle()
  const dropped = tops()
  drag.drop(0, -88)
  const trace: ReturnType<typeof tops>[] = []
  for (let index = 0; index < 20; index++) {
    await frame()
    trace.push(tops())
  }
  expect(order()).toEqual(["name", "note", "city", "amount"])
  const goal = { name: first.name!, note: first.city!, city: first.amount!, amount: first.note! }
  for (const [id, end] of Object.entries(goal)) {
    const left = [dropped, ...trace].map((one) => Math.abs(one[id]! - end))
    left.slice(1).forEach((now, index) => expect(now, `${id}, frame ${index}`).toBeLessThanOrEqual(left[index]! + 0.5))
    expect(left.at(-1), id).toBeLessThan(0.5)
  }
})
test("a column that is still on its way can be taken again, and follows at once", async () => {
  await render(<Example records={customers(3)} />)
  await openColumns()
  const first = press(handle("Not").element(), middleOf(handle("Not").element()))
  first.to(0, -10)
  first.to(0, -90)
  first.drop(0, -90)
  await frame()
  await frame()
  const second = press(handle("Not").element(), middleOf(handle("Not").element()))
  const from = tops().note!
  second.to(0, 6)
  expect(Math.abs(tops().note! - from - 6)).toBeLessThan(2)
  second.to(0, 40)
  await frame()
  expect(Math.abs(tops().note! - from - 40)).toBeLessThan(2)
  second.drop(0, 40)
  await settle()
  expect(order()).toEqual(["name", "city", "note", "amount"])
})
test("the table follows the density of its surroundings, and the list of columns is only about columns", async () => {
  await render(
    <div data-density="compact">
      <Example records={customers(3)} />
    </div>,
  )
  await settle()
  expect(rows()[0]!.getBoundingClientRect().height).toBe(28)
  await openColumns()
  expect(page.getByRole("radio").elements()).toEqual([])
})
test("the last shown column cannot be hidden", async () => {
  const two = columns.slice(1, 3)
  await render(<Example columns={two} start={{ columns: [{ id: "city", hidden: true }, { id: "amount" }] }} />)
  await button("Sütunlar").click()
  await expect.element(box("Tutar")).toHaveAttribute("aria-disabled", "true")
  await expect.element(box("Şehir")).not.toHaveAttribute("aria-disabled", "true")
})
test("a view that is broken or older than the columns does not break the table", async () => {
  await render(
    <Example
      records={customers(2)}
      start={{ columns: [{ id: "gone" }, { id: "amount" }], sorting: [{ column: "gone", direction: "asc" }] }}
    />,
  )
  expect(heads()).toEqual(["Tutar", "Ad", "Şehir", "Not"])
})
test("refreshing keeps the old rows, faded, and the table its height", async () => {
  const screen = await render(<Example />)
  await settle()
  const before = slot("data-table").getBoundingClientRect().height
  await screen.rerender(<Example state="refreshing" />)
  await settle()
  expect(rows()).toHaveLength(25)
  expect(Number(getComputedStyle(document.querySelector("tbody")!).opacity)).toBeLessThan(1)
  expect(slot("data-table").getBoundingClientRect().height).toBe(before)
  expect(document.querySelector("table")!.getAttribute("aria-busy")).toBe("true")
})
test("loading shows as many placeholder rows as the page size", async () => {
  await render(<Example state="loading" records={[]} start={{ pageSize: 50 }} />)
  expect(rows()).toHaveLength(50)
  await expect.element(page.getByRole("status").filter({ hasText: "Yükleniyor" })).toBeInTheDocument()
  expect(document.body.textContent).not.toContain("Henüz müşteri yok")
})
test("the last page is as tall as the others, so the page buttons stay where they are", async () => {
  await render(<Example />)
  await settle()
  // Measured from the table, because a click may scroll the page.
  const place = () =>
    button("Sonraki").element().getBoundingClientRect().top - slot("data-table").getBoundingClientRect().top
  const top = place()
  await button("Sonraki").click()
  await button("Sonraki").click()
  await settle()
  expect(rows()).toHaveLength(10)
  expect(Math.abs(place() - top)).toBeLessThan(2)
  await expect.element(button("Sonraki")).toHaveAttribute("aria-disabled", "true")
  await expect.element(button("Sonraki")).toHaveFocus()
})
test("empty and noMatch differ by whether a filter is set; error offers a retry", async () => {
  const onRetry = vi.fn()
  const screen = await render(<Example records={[]} filter={null} />)
  await expect.element(page.getByText("Henüz müşteri yok")).toBeVisible()
  await screen.rerender(<Example records={[]} filter="x" />)
  await expect.element(page.getByText("Uyan müşteri yok")).toBeVisible()
  await screen.rerender(<Example records={[]} filter="x" state="error" onRetry={onRetry} />)
  await expect.element(page.getByText("Uyan müşteri yok")).not.toBeInTheDocument()
  await button("Yeniden dene").click()
  expect(onRetry).toHaveBeenCalledOnce()
  await screen.rerender(<Example records={[]} filter="x" state="loading" onRetry={onRetry} />)
  await vi.waitFor(() => expect(slot("data-table").contains(document.activeElement)).toBe(true))
})
test("the first cell carries the record's link; clicking a checkbox does not follow it", async () => {
  const follow = vi.fn((event: React.MouseEvent) => event.preventDefault())
  await render(<Example recordLink={({ id }) => <a href={`#${id}`} onClick={follow} />} />)
  await expect.element(page.getByRole("link", { name: "Müşteri 1", exact: true })).toHaveAttribute("href", "#c1")
  await box("Seç Müşteri 1").click()
  expect(follow).not.toHaveBeenCalled()
  expect(seen.selection).toEqual({ kind: "records", ids: ["c1"] })
  await userEvent.click(rows()[0]!.lastElementChild!, { force: true })
  expect(follow).toHaveBeenCalledOnce()
})
test("a view and a page that change together, as with the back button, both stay", async () => {
  function Address() {
    const [at, setAt] = React.useState<{ filter: string | null; page: number }>({ filter: "a", page: 1 })
    return (
      <>
        <button type="button" onClick={() => setAt({ filter: null, page: 3 })}>
          Geri
        </button>
        <p data-slot="at">{at.page}</p>
        <DataTable
          columns={columns}
          records={customers(60)}
          recordId={({ id }) => id}
          view={{ ...readTableView<string>(null, ids), filter: at.filter }}
          onViewChange={() => {}}
          page={at.page}
          onPageChange={(page) => setAt((old) => ({ ...old, page }))}
          empty=""
          noMatch=""
          labels={labels}
          locale="tr"
          aria-label="Müşteriler"
        />
      </>
    )
  }
  await render(<Address />)
  await button("Geri").click()
  await settle()
  expect(slot("at").textContent).toBe("3")
  expect(names()[0]).toBe("Müşteri 51")
})
test.each([
  [Number.NaN, 1],
  [2.5, 2],
  [-4, 1],
])("page %d from a broken link shows page %d", async (asked, shown) => {
  await render(<Example startPage={asked} />)
  expect(names()[0]).toBe(`Müşteri ${(shown - 1) * 25 + 1}`)
  await vi.waitFor(() => expect(seen.page).toBe(shown))
})
test("a page beyond the last one shows the last one", async () => {
  await render(<Example startPage={9} />)
  await vi.waitFor(() => expect(seen.page).toBe(3))
  expect(names()[0]).toBe("Müşteri 51")
})
test("while a count is not known yet, the page stays", async () => {
  const onPageChange = vi.fn()
  await render(<Example startPage={3} records={[]} total={0} state="loading" onPageChange={onPageChange} />)
  await new Promise((resolve) => setTimeout(resolve, 100))
  expect(onPageChange).not.toHaveBeenCalled()
})
test("without selection there are no checkboxes", async () => {
  await render(<Example plain />)
  expect(document.querySelector("table [role=checkbox]")).toBeNull()
})
test("the columns are as wide after a change of density as they would have been from the start", async () => {
  const at = (density: string) => (
    <div data-density={density} style={{ width: 300 }}>
      <Example records={customers(30)} />
    </div>
  )
  const widths = () =>
    [...document.querySelectorAll("thead th")].map((head) => Math.round(head.getBoundingClientRect().width))
  const fresh = await render(at("compact"))
  await settle()
  const expected = widths()
  await fresh.unmount()
  const screen = await render(at("comfortable"))
  await settle()
  expect(widths()).not.toEqual(expected)
  await screen.rerender(at("compact"))
  await expect.poll(widths).toEqual(expected)
})
test("a table that appears while the density still glides gets the widths of the new density", async () => {
  const at = (density: string, isShown: boolean) => (
    <div data-density={density} style={{ width: 300 }}>
      {isShown && <Example records={customers(30)} />}
    </div>
  )
  const widths = () =>
    [...document.querySelectorAll("thead th")].map((head) => Math.round(head.getBoundingClientRect().width))
  const fresh = await render(at("compact", true))
  await settle()
  const expected = widths()
  await fresh.unmount()
  // Near the end of the glide, what is left of it is too little to notice by the height of the head.
  for (const progress of [0.5, 0.7, 0.8, 0.9]) {
    const screen = await render(at("comfortable", false))
    const place = document.querySelector<HTMLElement>("[data-density]")!
    // The browser must have seen the old density for a glide to start.
    getComputedStyle(place).getPropertyValue("--control-height")
    place.dataset.density = "compact"
    const gliding = document
      .getAnimations()
      .filter((one) => one instanceof CSSTransition && one.transitionProperty.startsWith("--"))
    expect(gliding.length).toBeGreaterThan(0)
    for (const one of gliding) {
      one.pause()
      one.currentTime = Number(one.effect!.getComputedTiming().endTime) * progress
    }
    await screen.rerender(at("compact", true))
    for (const one of gliding) one.play()
    await settle()
    await expect.poll(widths, { message: `at ${progress}` }).toEqual(expected)
    await screen.unmount()
  }
})
test("on a phone, nothing in the footer breaks or is cut off, however roomy", async () => {
  await page.viewport(375, 800)
  await render(
    <div data-density="comfortable" style={{ width: 300 }}>
      <Example start={{ pageSize: 100 }} records={customers(1200)} />
    </div>,
  )
  await settle()
  const range = page
    .getByText("1200 kayıttan 1–100", { exact: true })
    .or(page.getByText("1.200 kayıttan 1–100", { exact: true }))
    .element()
  expect(range.getBoundingClientRect().height).toBeLessThan(30)
  const size = slot("data-table-footer").querySelector<HTMLElement>("[data-slot=select-value]")!
  expect(size.scrollWidth).toBeLessThanOrEqual(size.clientWidth)
  await expect.element(page.getByRole("combobox", { name: "Sayfa boyu" })).toBeVisible()
})
test("100 rows with 12 columns scroll sideways at 375px, and the page does not", async () => {
  await page.viewport(375, 700)
  const many = Array.from({ length: 12 }, (_, index): DataTableColumn<Customer> => ({
    id: `k${index}`,
    header: `Sütun ${index}`,
    cell: () => "Uzunca bir değer",
  }))
  await render(<Example columns={many} records={customers(100)} start={{ pageSize: 100, columns: [] }} />)
  await settle()
  const container = slot("table-container")
  expect(rows()).toHaveLength(100)
  expect(container.scrollWidth).toBeGreaterThan(container.clientWidth)
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(375)
})
test.each(["dense", "compact", "cozy", "standard", "comfortable"])(
  "in %s, the box that selects the page has 24 pixels to itself",
  async (density) => {
    await render(
      <div data-density={density}>
        <Example records={customers(3)} />
      </div>,
    )
    await settle()
    const box = document.querySelector("thead [role=checkbox]")!.getBoundingClientRect()
    const next = document.querySelector("thead th button")!.getBoundingClientRect()
    expect(next.left - (box.left + box.width / 2)).toBeGreaterThanOrEqual(12)
  },
)
test.each(["light", "dark"] as const)("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  await render(
    <Example
      records={customers(5)}
      total={90}
      startSelection={{ kind: "records", ids: ["c2"] }}
      recordLink={({ id }) => <a href={`#${id}`} />}
      start={{ sorting: [{ column: "name", direction: "asc" }] }}
    />,
  )
  await settle()
  await expectNoAxeViolations(document.body)
  await box("Sayfayı seç").click()
  await settle()
  await expectNoAxeViolations(document.body)
  await button("Seçimi bırak").click()
  await button("Sütunlar").click()
  await settle()
  await expectNoAxeViolations(document.body)
})

const places = () =>
  [...document.querySelectorAll<HTMLElement>("thead th")].map(
    (head) => Math.round(head.getBoundingClientRect().left * 10) / 10,
  )
/** The longest names and amounts only come up on other pages, or in another order. */
const uneven = Array.from({ length: 40 }, (_, index): Customer => ({
  id: `u${index}`,
  name: index % 13 === 12 ? `Kapadokya Turizm ve Ticaret Anonim Şirketi ${index}` : `Ada ${index}`,
  city: index > 30 ? "Afyonkarahisar" : "Van",
  amount: index === 39 ? 98765432101 : index,
}))
test("sorting and turning the page leave every column where it is", async () => {
  await render(
    <div style={{ width: 640 }}>
      <Example records={uneven} start={{ pageSize: 10 }} />
    </div>,
  )
  await settle()
  const before = places()
  for (const name of ["Ad", "Ad", "Ad", "Şehir", "Şehir", "Tutar", "Tutar", "Sonraki", "Sonraki"]) {
    await button(name).click()
    expect(places(), name).toEqual(before)
  }
})
test("sorting, filtering and turning the page fade the records in where they are now; none slides", async () => {
  const mixed = Array.from({ length: 20 }, (_, index): Customer => ({
    id: `m${index}`,
    name: `Ada ${(index * 7) % 20}`,
    city: "Van",
    amount: index,
  }))
  const screen = await render(<Example records={mixed} start={{ pageSize: 10 }} />)
  await settle()
  const moves = async (change: () => Promise<unknown>) => {
    const before = rows()
    let seen: { row: HTMLElement; is: string[] }[] = []
    // Started with the change, so it runs right after the animations begin.
    const observer = new MutationObserver(() =>
      requestAnimationFrame(() => {
        seen = rows().map((row) => ({
          row,
          is: row
            .getAnimations()
            .flatMap((one) =>
              Object.keys((one.effect as KeyframeEffect).getKeyframes()[0]!).filter((key) =>
                ["opacity", "translate", "transform"].includes(key),
              ),
            ),
        }))
      }),
    )
    observer.observe(document.querySelector("tbody")!, { childList: true })
    await change()
    await expect.poll(() => seen.length).toBeGreaterThan(0)
    observer.disconnect()
    // What is still at its place has not changed, and stays as it is.
    for (const [index, { row, is }] of seen.entries())
      expect(is, row.textContent!).toEqual(before[index] === row ? [] : ["opacity"])
    await settle()
    return rows().filter((row, index) => before.includes(row) && before[index] !== row).length
  }
  // On one page before and after, at another place: the case that used to slide.
  expect(await moves(() => button("Ad").click())).toBeGreaterThan(0)
  await moves(() => button("Sonraki").click())
  await moves(() => screen.rerender(<Example records={mixed.filter((_, index) => index % 3 !== 0)} />))
})
test("a value that the server sends later is never cut off; its column makes room and keeps it", async () => {
  const few = customers(10)
  const wide = customers(10, 11).map((one, index) =>
    index === 3 ? { ...one, name: "Kapadokya Turizm ve Ticaret Anonim Şirketi Nevşehir Şubesi" } : one,
  )
  const at = (records: Customer[], page: number) => (
    <div style={{ width: 420 }}>
      <Example records={records} total={30} startPage={page} start={{ pageSize: 10 }} />
    </div>
  )
  const screen = await render(at(few, 1))
  await screen.rerender(at(wide, 1))
  await settle()
  for (const cell of document.querySelectorAll<HTMLElement>("tbody td[data-column]"))
    expect(cell.scrollWidth, cell.textContent!).toBeLessThanOrEqual(cell.clientWidth)
  const grown = places()
  await screen.rerender(at(few, 1))
  await settle()
  expect(places()).toEqual(grown)
})
