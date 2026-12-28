import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { TreeList, type TreeListItem } from "./tree-list"

const items: TreeListItem[] = [
  {
    id: "all",
    name: "Her yer",
    value: 100,
    before: 90,
    alwaysOpen: true,
    inside: [
      {
        id: "ege",
        name: "Ege",
        value: 60,
        before: 40,
        inside: [
          { id: "izmir", name: "İzmir", value: 45, before: 30 },
          { id: "aydin", name: "Aydın", value: 15, before: 10 },
        ],
      },
      {
        id: "marmara",
        name: "Marmara",
        value: 40,
        before: 50,
        inside: [{ id: "bursa", name: "Bursa", value: 40, before: 50 }],
      },
    ],
  },
]
function Example({
  first = "all",
  dir,
  onChange = () => {},
}: {
  first?: string
  dir?: "rtl"
  onChange?: (id: string) => void
}) {
  const [value, setValue] = React.useState(first)
  return (
    <div dir={dir} className="w-80">
      <TreeList
        label="Yerler"
        items={items}
        value={value}
        onValueChange={(id) => {
          setValue(id)
          onChange(id)
        }}
        defaultOpen={["ege"]}
        format={(amount) => `${Math.round(amount)} lira`}
      />
    </div>
  )
}
const row = (name: string | RegExp) => page.getByRole("treeitem", { name })
const names = () =>
  [...document.querySelectorAll<HTMLElement>("[data-slot=tree-list-item]:not([inert])")]
    .toSorted((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)
    .map((one) => one.dataset.id)
const list = () => document.querySelector<HTMLElement>("[data-slot=tree-list]")!
const plate = () => document.querySelector<HTMLElement>("[data-slot=tree-list-plate]")!
const fold = async () => {
  document.querySelector<HTMLElement>("[data-id=ege] [data-slot=tree-list-fold]")!.click()
  await new Promise(requestAnimationFrame)
}
function expectPlateOn(id: string) {
  const [under, over] = [
    plate().getBoundingClientRect(),
    document.querySelector(`[data-id="${id}"]`)!.getBoundingClientRect(),
  ]
  for (const side of ["left", "top", "width", "height"] as const)
    expect(under[side], `${id} ${side}`).toBeCloseTo(over[side], 0)
}

test("the plate goes to the chosen row", async () => {
  const onChange = vi.fn()
  await render(<Example onChange={onChange} />)
  await settle()
  expectPlateOn("all")
  await row(/İzmir/).click()
  await settle()
  expect(onChange).toHaveBeenCalledWith("izmir")
  await expect.element(row(/İzmir/)).toHaveAttribute("aria-selected", "true")
  expectPlateOn("izmir")
})
test("the arrow at the side folds without choosing, and the height follows", async () => {
  const onChange = vi.fn()
  await render(<Example onChange={onChange} />)
  await settle()
  const height = list().offsetHeight
  expect(names()).toEqual(["all", "ege", "izmir", "aydin", "marmara"])
  await fold()
  await settle()
  expect(names()).toEqual(["all", "ege", "marmara"])
  expect(list().offsetHeight).toBeLessThan(height)
  expect(onChange).not.toHaveBeenCalled()
  await expect.element(row(/Ege/)).toHaveAttribute("aria-expanded", "false")
})
test("when the chosen one is folded away, the plate waits on the row that holds it", async () => {
  await render(<Example first="aydin" />)
  await settle()
  await fold()
  await settle()
  expectPlateOn("ege")
  await fold()
  await settle()
  expectPlateOn("aydin")
})
test("one that is chosen from somewhere else comes out of what holds it", async () => {
  const at = (value: string) => <TreeList label="Yerler" items={items} value={value} onValueChange={() => {}} />
  const view = await render(at("all"))
  expect(names()).toEqual(["all", "ege", "marmara"])
  await view.rerender(at("bursa"))
  await settle()
  expect(names()).toEqual(["all", "ege", "marmara", "bursa"])
  expectPlateOn("bursa")
})
test.each([undefined, "rtl"] as const)("the keys go through the tree, dir=%s", async (dir) => {
  await render(<Example dir={dir} />)
  const [inward, outward] = dir ? ["{ArrowLeft}", "{ArrowRight}"] : ["{ArrowRight}", "{ArrowLeft}"]
  await userEvent.keyboard("{Tab}")
  await expect.element(row(/Her yer/)).toHaveFocus()
  await userEvent.keyboard("{ArrowDown}{ArrowDown}")
  await expect.element(row(/İzmir/)).toHaveFocus()
  await userEvent.keyboard(outward)
  await expect.element(row(/Ege/)).toHaveFocus()
  await userEvent.keyboard(outward)
  await expect.element(row(/Ege/)).toHaveAttribute("aria-expanded", "false")
  await userEvent.keyboard(`{End}${inward}`)
  await expect.element(row(/Marmara/)).toHaveAttribute("aria-expanded", "true")
  await userEvent.keyboard(inward)
  await expect.element(row(/Bursa/)).toHaveFocus()
  await userEvent.keyboard("{Enter}")
  await expect.element(row(/Bursa/)).toHaveAttribute("aria-selected", "true")
  await userEvent.keyboard("{Home}m")
  await expect.element(row(/Marmara/)).toHaveFocus()
})
test("rows go to their new places when the order changes", async () => {
  const flat = (order: string[]) => <TreeList label="Yerler" items={order.map((id) => ({ id, name: id, value: 1 }))} />
  const view = await render(flat(["a", "b", "c"]))
  await view.rerender(flat(["c", "a", "b"]))
  await settle()
  expect(names()).toEqual(["c", "a", "b"])
})
test("without a choice, a click on a row folds it, and the app can keep what is open", async () => {
  const onOpenChange = vi.fn()
  await render(<TreeList label="Yerler" items={items[0]!.inside!} open={["ege"]} onOpenChange={onOpenChange} />)
  expect(plate()).toBeNull()
  await row(/Marmara/).click()
  expect(onOpenChange).toHaveBeenLastCalledWith(["ege", "marmara"])
  await row(/Ege/).click()
  expect(onOpenChange).toHaveBeenLastCalledWith([])
})
test("a long name is cut, and the amounts stay in line", async () => {
  await render(
    <div className="w-64">
      <TreeList
        label="Yerler"
        format={(value) => `${value} lira`}
        items={[
          { id: "a", name: "Güneydoğu Anadolu Bölge Müdürlüğü ve bağlı şubeleri", value: 12000 },
          { id: "b", name: "Ege", value: 5 },
        ]}
      />
    </div>,
  )
  const ends = [...document.querySelectorAll("[data-slot=rolling-number]")].map(
    (one) => one.getBoundingClientRect().right,
  )
  expect(ends[0]).toBeCloseTo(ends[1]!, 0)
  expect(list().scrollWidth).toBe(list().clientWidth)
})
test.each(["light", "dark"])("has no accessibility violations in %s", async (theme) => {
  setTheme(theme)
  await render(<Example first="izmir" />)
  await settle()
  await expectNoAxeViolations(document.body)
})
