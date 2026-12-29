import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { settle } from "@/registry/test/animations"
import { setTheme } from "@/registry/test/theme"
import { Button } from "./button"
import { Item, ItemList, ItemListSection } from "./item-list"

const remove = vi.fn()
function Files({ off }: { off?: string }) {
  const [open, setOpen] = React.useState("a")
  return (
    <main>
      <ItemList label="Files" value={open} onValueChange={setOpen}>
        {["a", "b", "c"].map((id) => (
          <Item
            key={id}
            value={id}
            title={`File ${id}`}
            note="PDF"
            aside="2 MB"
            disabled={id === off}
            actions={
              <Button variant="ghost" size="sm" onClick={() => remove(id)}>
                {`Remove ${id}`}
              </Button>
            }
          />
        ))}
      </ItemList>
      <button type="button">After</button>
    </main>
  )
}
const file = (id: string) => page.getByRole("button", { name: `File ${id}` })
const chosen = () => [...document.querySelectorAll("[aria-pressed=true]")].map((one) => one.getAttribute("aria-label"))
const actions = (index: number) => document.querySelectorAll<HTMLElement>("[data-slot=item-actions]")[index]!
const shown = (index: number) => getComputedStyle(actions(index)).opacity

test("a press chooses one, and the arrow keys carry the choice along", async () => {
  await render(<Files />)
  await file("b").click()
  await expect.poll(chosen).toEqual(["File b"])
  await userEvent.keyboard("{ArrowDown}")
  await expect.poll(chosen).toEqual(["File c"])
  expect(document.activeElement).toBe(file("c").element())
  await userEvent.keyboard("{ArrowDown}{ArrowUp}")
  await expect.poll(chosen).toEqual(["File b"])
})
test("the line about it and its end are read out after the name", async () => {
  await render(<Files />)
  await expect.element(file("b")).toHaveAccessibleDescription("PDF 2 MB")
})
test("while one is worked on, no other can be chosen, and the focus stays", async () => {
  const choose = vi.fn()
  const list = (pending?: string) => (
    <ItemList label="Files" pending={pending} onValueChange={choose}>
      <Item value="a" title="File a" />
      <Item value="b" title="File b" />
    </ItemList>
  )
  const screen = await render(list())
  await file("a").click()
  await screen.rerender(list("a"))
  expect(document.activeElement).toBe(file("a").element())
  await expect.element(file("a")).toHaveAttribute("aria-busy", "true")
  await file("b").click({ force: true })
  expect(choose.mock.calls).toEqual([["a"]])
})
test("the actions take the place of the end, and the row keeps its size", async () => {
  remove.mockClear()
  await render(<Files />)
  await page.getByRole("button", { name: "After" }).hover()
  await expect.poll(() => shown(1)).toBe("0")
  const row = file("b").element().parentElement!
  const { width, height } = row.getBoundingClientRect()
  await file("b").hover()
  await expect.poll(() => shown(1)).toBe("1")
  expect(row.getBoundingClientRect()).toMatchObject({ width, height })
  await page.getByRole("button", { name: "Remove b" }).click()
  expect(remove).toHaveBeenCalledWith("b")
  // An action is not a choice.
  expect(chosen()).toEqual(["File a"])
})
test("Tab goes from a row to its actions, which can be seen then", async () => {
  await render(<Files />)
  await page.getByRole("button", { name: "After" }).hover()
  await userEvent.keyboard("{Tab}{Tab}")
  expect(document.activeElement?.textContent).toBe("Remove a")
  await expect.poll(() => shown(0)).toBe("1")
  // The arrow keys belong to the rows.
  await userEvent.keyboard("{ArrowDown}")
  expect(chosen()).toEqual(["File a"])
})
test("a link without actions keeps its end while the pointer is on it", async () => {
  await render(talks("dock"))
  await page.getByRole("link", { name: "Loading dock" }).hover()
  await settle()
  expect(getComputedStyle(page.getByText("Monday").element()).opacity).toBe("1")
})
test("a disabled one is passed over and has no actions", async () => {
  await render(<Files off="b" />)
  await expect.element(file("b")).toBeDisabled()
  ;(file("a").element() as HTMLElement).focus()
  await userEvent.keyboard("{ArrowDown}")
  await expect.poll(chosen).toEqual(["File c"])
  await expect.element(page.getByRole("button", { name: "Remove b" })).not.toBeInTheDocument()
})
test("a row can be a link, and without a choice it is only read", async () => {
  await render(
    <ItemList label="People">
      <Item title="Lena Vogt" render={<a href="#lena" />} />
      <Item title="Last payment" aside="€48,210" />
    </ItemList>,
  )
  await expect.element(page.getByRole("link", { name: "Lena Vogt" })).toHaveAttribute("href", "#lena")
  await expect.element(page.getByRole("button")).not.toBeInTheDocument()
  expect(page.getByRole("listitem").elements()).toHaveLength(2)
})
const talks = (open: string, count = 3) => (
  <section>
    <ItemList label="Conversations" value={open}>
      <ItemListSection label="People">
        <Item
          value="lena"
          title="Lena Vogt"
          note="The plates are here"
          aside="09:40"
          unread={{ count, label: `${count} unread` }}
          render={<a href="#lena" />}
        />
      </ItemListSection>
      <ItemListSection label="Rooms">
        <Item value="dock" title="Loading dock" aside="Monday" render={<a href="#dock" />} />
      </ItemListSection>
    </ItemList>
  </section>
)
test("rows that are links mark the open one, and sections have their headings as names", async () => {
  const screen = await render(talks("dock"))
  const dock = page.getByRole("list", { name: "Rooms" }).getByRole("link", { name: "Loading dock" })
  await expect.element(dock).toHaveAttribute("aria-current", "page")
  const plate = () => document.querySelector("[data-under]")!.getBoundingClientRect()
  await settle()
  expect(plate().top).toBeCloseTo(dock.element().getBoundingClientRect().top, 0)
  await screen.rerender(talks("lena"))
  await expect.element(dock).not.toHaveAttribute("aria-current")
  await settle()
  expect(plate().top).toBeLessThan(dock.element().getBoundingClientRect().top)
})
test("what is unread is part of the name, in the words of the app, and ends at 99", async () => {
  const shown = () => document.querySelector("[data-slot=item-unread]")!
  const screen = await render(talks("dock"))
  await expect.element(page.getByRole("link", { name: "Lena Vogt, 3 unread", exact: true })).toBeVisible()
  await screen.rerender(talks("dock", 140))
  await expect.element(page.getByRole("link", { name: "Lena Vogt, 140 unread", exact: true })).toBeVisible()
  await expect.poll(() => shown().textContent).toBe("99+")
  await screen.rerender(talks("dock", 0))
  await expect.element(page.getByRole("link", { name: "Lena Vogt", exact: true })).toBeVisible()
  await expect.poll(() => getComputedStyle(shown()).opacity).toBe("0")
})
test("the arrow keys go through all sections, and a link waits for Enter", async () => {
  location.hash = ""
  await render(talks("lena"))
  await userEvent.keyboard("{Tab}{ArrowDown}")
  expect(document.activeElement?.getAttribute("aria-label")).toBe("Loading dock")
  expect(location.hash).toBe("")
  await userEvent.keyboard("{Enter}")
  expect(location.hash).toBe("#dock")
  await userEvent.keyboard("{Home}")
  expect(document.activeElement?.getAttribute("aria-label")).toBe("Lena Vogt, 3 unread")
})
test("while nothing is in it, it says so", async () => {
  await render(
    <ItemList label="Conversations" empty="No conversations yet">
      {[]}
    </ItemList>,
  )
  await expect.element(page.getByText("No conversations yet")).toBeVisible()
  await expect.element(page.getByRole("list")).not.toBeInTheDocument()
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  await render(
    <>
      <Files />
      {talks("lena")}
    </>,
  )
  await settle()
  await expectNoAxeViolations(document.body)
})
test("in a page that is read from right to left, a long Latin name loses its end and not its beginning", async () => {
  await render(
    <div dir="rtl" className="w-48">
      <ItemList label="أسطر">
        <Item title="NORDWERK METALL GMBH RE 20931, DECEMBER" />
        <Item title="شركة النور" />
      </ItemList>
    </div>,
  )
  const [latin, arabic] = ["NORDWERK METALL GMBH RE 20931, DECEMBER", "شركة النور"].map(
    (name) => page.getByText(name).element() as HTMLElement,
  )
  expect(latin!.scrollWidth).toBeGreaterThan(latin!.clientWidth)
  expect(getComputedStyle(latin!).direction).toBe("ltr")
  // Both still begin at the right side.
  expect(latin!.getBoundingClientRect().right).toBe(arabic!.getBoundingClientRect().right)
})
test("where a choice starts something, the arrow keys only move the focus", async () => {
  const choose = vi.fn()
  await render(
    <ItemList label="Files" activateOnFocus={false} onValueChange={choose}>
      <Item value="a" title="File a" />
      <Item value="b" title="File b" />
    </ItemList>,
  )
  await userEvent.tab()
  await userEvent.keyboard("{ArrowDown}")
  expect(document.activeElement).toBe(file("b").element())
  expect(choose).not.toHaveBeenCalled()
  await userEvent.keyboard("{Enter}")
  expect(choose.mock.calls).toEqual([["b"]])
})
test("a long name and its note can take more than one line, and end there", async () => {
  const words =
    "The picture on the first page is much too dark on my phone, and the text over it cannot be read ".repeat(3)
  const list = (lines?: 1 | 2 | 3) => (
    <div style={{ width: 320 }}>
      <ItemList label="Wishes" lines={lines}>
        <Item title={words} note={words} />
      </ItemList>
    </div>
  )
  const heights = () =>
    [...document.querySelectorAll<HTMLElement>("[data-slot=item] > span:nth-last-child(2) > span")].map((one) =>
      Math.round(one.getBoundingClientRect().height / parseFloat(getComputedStyle(one).lineHeight)),
    )
  const screen = await render(list())
  expect(heights()).toEqual([1, 1])
  await screen.rerender(list(2))
  expect(heights()).toEqual([2, 2])
  await screen.rerender(list(3))
  expect(heights()).toEqual([3, 3])
})
