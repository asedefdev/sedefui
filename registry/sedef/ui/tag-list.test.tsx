import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"

import { type Tag, TagList } from "./tag-list"

const labels = {
  add: "Add",
  more: (many: number) => `${many} more`,
  find: "Find a label",
  create: (name: string) => `Add “${name}”`,
  none: "Nothing is called that",
}
const tags: Tag[] = [
  { id: "a", name: "Above €10,000", locked: "by a rule" },
  { id: "b", name: "Steel" },
  { id: "c", name: "İhracat" },
  { id: "d", name: "Damage" },
  ...Array.from({ length: 3000 }, (_, index) => ({ id: `n${index}`, name: `Project ${index}` })),
]
function List({
  start = ["a", "b", "c", "d"],
  onChange,
  ...props
}: { start?: string[]; onChange?: (value: string[]) => void } & Partial<React.ComponentProps<typeof TagList>>) {
  const [value, setValue] = React.useState(start)
  return (
    <TagList
      label="Labels"
      tags={tags}
      value={value}
      labels={labels}
      onValueChange={(next) => {
        setValue(next)
        onChange?.(next)
      }}
      {...props}
    />
  )
}
const line = () => page.getByRole("group", { name: "Labels" }).element()

test("stays on one line, and counts those without room by their names", async () => {
  const { rerender } = await render(
    <div style={{ width: 900 }}>
      <List />
    </div>,
  )
  await expect.element(page.getByRole("button", { name: "Add" })).toBeVisible()
  const height = line().getBoundingClientRect().height
  await rerender(
    <div style={{ width: 240 }}>
      <List />
    </div>,
  )
  await expect.element(page.getByRole("button", { name: /more: .*Damage/ })).toBeVisible()
  expect(line().getBoundingClientRect().height).toBe(height)
  expect(line().scrollWidth).toBeLessThanOrEqual(240)
})

test("finds a label without its marks, and Enter changes the first one", async () => {
  const change = vi.fn()
  await render(<List start={["a"]} onChange={change} />)
  await userEvent.click(page.getByRole("button", { name: "Add" }))
  await expect.element(page.getByRole("textbox", { name: "Find a label" })).toHaveFocus()
  await userEvent.keyboard("ihr{Enter}")
  expect(change).toHaveBeenLastCalledWith(["a", "c"])
  await expect.element(page.getByRole("textbox", { name: "Find a label" })).toHaveValue("")
})

test("the arrow keys go to the labels, and one that a rule has set stays", async () => {
  const change = vi.fn()
  await render(<List onChange={change} start={["a", "b"]} />)
  await userEvent.click(page.getByRole("button", { name: /Add|more/ }))
  await expect.element(page.getByRole("checkbox", { name: /Above/ })).toBeDisabled()
  await expect.element(page.getByText("by a rule")).toBeVisible()
  await userEvent.click(page.getByRole("checkbox", { name: "Steel" }))
  expect(change).toHaveBeenLastCalledWith(["a"])
  await userEvent.keyboard("{ArrowDown} ")
  expect(change).toHaveBeenLastCalledWith(["a", "c"])
})

test("makes a new one of what was typed, and not a second one with the same name", async () => {
  const create = vi.fn()
  await render(<List onCreate={create} />)
  await userEvent.click(page.getByRole("button", { name: /Add|more/ }))
  await userEvent.keyboard("steel")
  expect(page.getByRole("button", { name: /“/ }).elements()).toHaveLength(0)
  await userEvent.keyboard("works{Enter}")
  expect(create).toHaveBeenCalledExactlyOnceWith("steelworks")
})

test("thousands are drawn as somebody scrolls to them", async () => {
  await render(<List />)
  await userEvent.click(page.getByRole("button", { name: /Add|more/ }))
  const boxes = () => page.getByRole("checkbox").elements()
  await expect.poll(() => boxes().length).toBe(60)
  const scroller = boxes()[0]!.closest(".overflow-y-auto")!
  scroller.scrollTop = scroller.scrollHeight
  await expect.poll(() => boxes().length).toBe(120)
})

test("without onValueChange it is only read", async () => {
  await render(
    <div style={{ width: 240 }}>
      <TagList label="Few" tags={tags} value={["b"]} labels={labels} />
      <TagList label="Labels" tags={tags} value={["a", "b", "c", "d"]} labels={labels} />
    </div>,
  )
  await expect.element(page.getByRole("button")).toHaveLength(1)
  await userEvent.click(page.getByRole("button"))
  await expect.element(page.getByRole("checkbox", { name: "Steel" })).toBeDisabled()
})

test.each(["light", "dark"] as const)("is accessible in %s", async (theme) => {
  setTheme(theme)
  await render(
    <div className="bg-background p-4 text-foreground">
      <List onCreate={() => {}} />
    </div>,
  )
  await userEvent.click(page.getByRole("button", { name: /Add|more/ }))
  await settle()
  await expectNoAxeViolations(document.body)
})
