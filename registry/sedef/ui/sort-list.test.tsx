import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { SortList, type SortListLabels, type SortListProps } from "./sort-list"

const labels: SortListLabels = {
  row: (name, place, of) => `${name}, place ${place} of ${of}`,
  how: "Space lifts it.",
  lifted: (name) => `${name} is lifted`,
  moved: (name, place) => `${name}, place ${place}`,
  placed: (name, place) => `${name} stays in place ${place}`,
  back: (name) => `${name} is back`,
}
const all = ["Nordwerk", "Anadolu", "Rhein", "Marmara"]
function Example({ onOrder, ...props }: Partial<SortListProps> & { onOrder?: (ids: string[]) => void }) {
  const [ids, setIds] = React.useState(all)
  return (
    <SortList
      className="w-96"
      label="Who is paid first"
      items={ids.map((id) => ({ id, name: id, note: "Due tomorrow", aside: "€100" }))}
      onOrderChange={(next) => {
        onOrder?.(next)
        setIds(next)
      }}
      locale="en-GB"
      labels={labels}
      {...props}
    />
  )
}
const order = () => [...document.querySelectorAll<HTMLElement>("[data-item]")].map((one) => one.dataset.item)
const row = (name: string) => document.querySelector<HTMLElement>(`[data-item=${name}]`)!
const at = (element: Element) => {
  const { left, top, width, height } = element.getBoundingClientRect()
  return { clientX: left + width / 2, clientY: top + height / 2 }
}
const point = (type: string, target: Element, where: { clientX: number; clientY: number }, pointerType = "mouse") =>
  target.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, button: 0, pointerType, ...where }))
/** Down over the next two rows. */
function pull(from: Element, by: number, pointerType?: string) {
  from.setPointerCapture = () => {}
  const start = at(from)
  point("pointerdown", from, start, pointerType)
  for (const share of [0.3, 0.6, 1])
    point("pointermove", from, { ...start, clientY: start.clientY + by * share }, pointerType)
  point("pointerup", from, { ...start, clientY: start.clientY + by }, pointerType)
}

test("a row is pulled to another place", async () => {
  const onOrder = vi.fn()
  await render(<Example onOrder={onOrder} />)
  pull(row("Nordwerk").querySelector("[data-cover]")!, row("Rhein").offsetTop - row("Nordwerk").offsetTop)
  await expect.poll(order).toEqual(["Anadolu", "Rhein", "Nordwerk", "Marmara"])
  expect(onOrder).toHaveBeenCalledOnce()
})
test("a finger pulls by the grip, and scrolls everywhere else", async () => {
  await render(<Example />)
  const by = row("Rhein").offsetTop - row("Nordwerk").offsetTop
  pull(row("Nordwerk").querySelector("[data-cover]")!, by, "touch")
  expect(order()).toEqual(all)
  pull(row("Nordwerk").querySelector("[data-grip]")!, by, "touch")
  await expect.poll(order).toEqual(["Anadolu", "Rhein", "Nordwerk", "Marmara"])
})
test("Space lifts, the arrow keys move, Space puts down, and the focus goes along", async () => {
  await render(<Example />)
  await userEvent.keyboard("{Tab}{ArrowDown}")
  await expect.element(page.getByRole("button", { name: "Anadolu, place 2 of 4" })).toHaveFocus()
  expect(order()).toEqual(all)
  await userEvent.keyboard(" ")
  await expect
    .element(page.getByRole("button", { name: "Anadolu, place 2 of 4" }))
    .toHaveAttribute("aria-pressed", "true")
  await userEvent.keyboard("{ArrowDown}")
  await expect.poll(order).toEqual(["Nordwerk", "Rhein", "Anadolu", "Marmara"])
  await expect.element(page.getByRole("button", { name: "Anadolu, place 3 of 4" })).toHaveFocus()
  await expect.element(page.getByRole("status")).toHaveTextContent("Anadolu, place 3")
  await userEvent.keyboard("{End} ")
  await expect.poll(order).toEqual(["Nordwerk", "Rhein", "Marmara", "Anadolu"])
  await expect.element(page.getByRole("status")).toHaveTextContent("Anadolu stays in place 4")
})
test("Escape puts a lifted row back, and closes nothing else", async () => {
  const outside = vi.fn()
  await render(
    <div role="presentation" onKeyDown={(event) => event.key === "Escape" && outside()}>
      <Example />
    </div>,
  )
  await userEvent.keyboard("{Tab} {ArrowDown}{ArrowDown}")
  await expect.poll(order).toEqual(["Anadolu", "Rhein", "Nordwerk", "Marmara"])
  await userEvent.keyboard("{Escape}")
  await expect.poll(order).toEqual(all)
  expect(outside).not.toHaveBeenCalled()
  await userEvent.keyboard("{Escape}")
  expect(outside).toHaveBeenCalledOnce()
})
test("while it is disabled the order is only read, and an empty one says so", async () => {
  const screen = await render(<Example disabled />)
  expect(document.querySelector("[data-cover]")).toBeNull()
  await expect.element(page.getByRole("listitem").first()).toBeVisible()
  await screen.rerender(<Example items={[]} empty="Nobody waits for money." />)
  await expect.element(page.getByText("Nobody waits for money.")).toBeVisible()
})
test.each(["light", "dark"])("has no axe violations in %s, also past the limit", async (theme) => {
  setTheme(theme)
  const screen = await render(<Example limit={2} limitText="The money is enough for the first 2." />)
  await settle()
  await expectNoAxeViolations(screen.container)
})
