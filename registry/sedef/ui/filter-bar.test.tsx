import * as React from "react"
import { expect, test } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Filter, FilterBar, FilterChoice, FilterOption } from "./filter-bar"

const names = ["İnternet", "Mağaza", "Ortak"]
function Example({ width = "56rem", dir }: { width?: string; dir?: "rtl" }) {
  const [isWhole, setWhole] = React.useState(true)
  const [chosen, setChosen] = React.useState<string[]>([])
  return (
    <div dir={dir} style={{ width }}>
      <FilterBar
        label="Süzgeçler"
        active={!isWhole || chosen.length > 0}
        onClear={() => {
          setWhole(true)
          setChosen([])
        }}
        clearLabel="Hepsini kaldır"
      >
        <Filter
          label="Dönem"
          value={isWhole ? "Bütün yıl" : "Son 4 hafta"}
          active={!isWhole}
          onClear={() => setWhole(true)}
          clearLabel="Dönemi kaldır"
        >
          <FilterChoice selected={isWhole} onClick={() => setWhole(true)}>
            Bütün yıl
          </FilterChoice>
          <FilterChoice selected={!isWhole} onClick={() => setWhole(false)} aside="30 Kas – 27 Ara">
            Son 4 hafta
          </FilterChoice>
        </Filter>
        <Filter
          label="Kanal"
          value={chosen.join(", ") || "Hepsi"}
          active={chosen.length > 0}
          onClear={() => setChosen([])}
          clearLabel="Kanalı kaldır"
        >
          {names.map((name, index) => (
            <FilterOption
              key={name}
              checked={chosen.includes(name)}
              onCheckedChange={(checked) =>
                setChosen(checked ? [...chosen, name] : chosen.filter((one) => one !== name))
              }
              share={1 / (index + 1)}
              aside={String(90 / (index + 1))}
            >
              {name}
            </FilterOption>
          ))}
        </Filter>
        <Filter label="Ürün" value="Hepsi" active={false} onClear={() => {}} clearLabel="Ürünü kaldır">
          a
        </Filter>
        <Filter label="Müşteri" value="Hepsi" active={false} onClear={() => {}} clearLabel="Müşteriyi kaldır">
          b
        </Filter>
      </FilterBar>
    </div>
  )
}
const filters = () => [...document.querySelectorAll<HTMLElement>("[data-slot=filter]")]
/** Where each one is in the bar, and how large. */
const boxes = () => {
  const bar = document.querySelector("[data-slot=filter-bar]")!.getBoundingClientRect()
  return [bar, ...filters().map((one) => one.getBoundingClientRect())].map(({ left, top, width, height }) => [
    left - bar.left,
    top - bar.top,
    width,
    height,
  ])
}
const clearAll = () => page.getByRole("button", { name: "Hepsini kaldır" })

test("says its name and its value, and takes effect at once", async () => {
  await render(<Example />)
  await page.getByRole("button", { name: /Kanal\s*Hepsi/ }).click()
  await page.getByRole("checkbox", { name: /Mağaza/ }).click()
  await page.getByRole("checkbox", { name: /Ortak/ }).click()
  await userEvent.keyboard("{Escape}")
  await expect.element(page.getByRole("button", { name: /Kanal\s*Mağaza, Ortak/ })).toHaveFocus()
  expect(filters()[1]!.hasAttribute("data-on")).toBe(true)
})
test.each(["56rem", "20rem"])("nothing moves when filters come into force and go, %s wide", async (width) => {
  await render(<Example width={width} />)
  await settle()
  const before = boxes()
  await page.getByRole("button", { name: /^Dönem\s/ }).click()
  await page.getByRole("button", { name: /^Son 4 hafta/ }).click()
  await userEvent.keyboard("{Escape}")
  await settle()
  expect(boxes()).toEqual(before)
  await page.getByRole("button", { name: "Dönemi kaldır" }).click()
  await settle()
  expect(boxes()).toEqual(before)
  await expect.element(page.getByRole("button", { name: /Dönem\s*Bütün yıl/ })).toBeVisible()
})
test("one button clears them all, and is out of the way when none is in force", async () => {
  await render(<Example />)
  expect(document.querySelector<HTMLElement>("[data-slot=filter-bar-clear]")!.inert).toBe(true)
  await page.getByRole("button", { name: /^Kanal\s/ }).click()
  await page.getByRole("checkbox", { name: /Mağaza/ }).click()
  await userEvent.keyboard("{Escape}")
  await clearAll().click()
  await expect.element(page.getByRole("button", { name: /Kanal\s*Hepsi/ })).toBeVisible()
  expect(filters().filter((one) => one.hasAttribute("data-on"))).toEqual([])
})
test("a choice says whether it is the one in force", async () => {
  await render(<Example />)
  await page.getByRole("button", { name: /^Dönem\s/ }).click()
  await expect
    .element(page.getByRole("button", { name: "Bütün yıl", exact: true }))
    .toHaveAttribute("aria-pressed", "true")
  await expect.element(page.getByRole("button", { name: /Son 4 hafta/ })).toHaveAttribute("aria-pressed", "false")
})
test("the first one has a row to itself on a phone, and all stay inside", async () => {
  await render(<Example width="20rem" />)
  await settle()
  const [bar, first, second, third, last] = [document.querySelector("[data-slot=filter-bar]")!, ...filters()].map(
    (one) => one.getBoundingClientRect(),
  )
  expect(first!.width).toBeGreaterThan(second!.width * 1.8)
  expect(second!.top).toBe(third!.top)
  expect(last!.width).toBeCloseTo(first!.width, 0)
  expect(last!.right).toBeLessThan(bar!.right)
})
test("reads from right to left", async () => {
  await render(<Example dir="rtl" />)
  await page.getByRole("button", { name: /^Dönem\s/ }).click()
  await page.getByRole("button", { name: /^Son 4 hafta/ }).click()
  await userEvent.keyboard("{Escape}")
  await settle()
  const [first, second] = filters().map((one) => one.getBoundingClientRect())
  expect(first!.left).toBeGreaterThan(second!.left)
  expect(
    page.getByRole("button", { name: "Dönemi kaldır" }).element().getBoundingClientRect().left - first!.left,
  ).toBeLessThan(10)
})
test.each(["light", "dark"])("has no accessibility violations in %s", async (theme) => {
  setTheme(theme)
  await render(<Example />)
  await page.getByRole("button", { name: /^Kanal\s/ }).click()
  await page.getByRole("checkbox", { name: /Mağaza/ }).click()
  await settle()
  await expectNoAxeViolations(document.body)
})
