import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"

import { Parts, type PartItem, type PartsLabels, type PartsProps, partsRest } from "./parts"

const items: PartItem[] = [
  { id: "bt", name: "Bilişim", value: 200 },
  {
    id: "ur",
    name: "Üretim",
    parts: [
      { id: "celik", name: "Çelik", value: 400 },
      { id: "enerji", name: "Enerji", value: 200 },
    ],
  },
  { id: "kira", name: "Kira", value: 150 },
  { id: "posta", name: "Posta", value: 10 },
  { id: "egitim", name: "Eğitim", value: 40 },
]
const labels: PartsLabels = {
  rest: (count) => `${count} küçük`,
  back: (to) => `Geri: ${to}`,
  share: ({ share, all }) => `${all} içinde ${share}`,
  largest: ({ name, share }) => `En büyüğü ${name}, ${share}`,
}
function Example({
  first = [],
  onChange,
  dir,
  width = 800,
  ...props
}: Partial<PartsProps> & { first?: string[]; onChange?: (path: string[]) => void; width?: number }) {
  const [path, setPath] = React.useState(first)
  return (
    <div dir={dir} style={{ width }}>
      <Parts
        label="Harcama"
        items={items}
        format={(value) => `${value} lira`}
        locale="tr"
        labels={labels}
        value={path}
        onValueChange={(next) => {
          setPath(next)
          onChange?.(next)
        }}
        {...props}
      />
    </div>
  )
}
const figure = () => page.getByRole("figure", { name: "Harcama" })
const part = (name: RegExp) => page.getByRole("button", { name })
const said = () => figure().element().textContent

test("it says the sum, the largest part, and keeps the small ones together", async () => {
  await render(<Example />)
  await expect.poll(said).toContain("1000 lira")
  expect(said()).toContain("En büyüğü Üretim, %60")
  await expect.element(part(/^2 küçük/)).toBeVisible()
  expect(said()).toContain("2 küçük50 lira")
})
test("a press opens a part, the sum goes to it, and the same button leads back", async () => {
  const onChange = vi.fn()
  await render(<Example onChange={onChange} />)
  await part(/^Üretim/).click()
  expect(onChange).toHaveBeenLastCalledWith(["ur"])
  await expect.poll(said).toContain("600 lira1000 lira içinde %60")
  await expect.element(page.getByText("Çelik", { exact: true })).toBeVisible()
  await expect.element(part(/^Üretim/)).toHaveAttribute("aria-expanded", "true")
  expect(document.activeElement).toBe(part(/^Üretim/).element())
  await settle()
  await userEvent.keyboard("{Enter}")
  expect(onChange).toHaveBeenLastCalledWith([])
  expect(document.activeElement?.textContent).toContain("Üretim")
  await expect.poll(() => page.getByText("Çelik", { exact: true }).query()).toBeNull()
})
test("the small ones open to their names, and add up to the same", async () => {
  const onChange = vi.fn()
  await render(<Example onChange={onChange} />)
  await part(/^2 küçük/).click()
  expect(onChange).toHaveBeenLastCalledWith([partsRest])
  await expect.poll(said).toContain("50 lira1000 lira içinde %5")
  await expect.element(page.getByText("Posta", { exact: true })).toBeVisible()
})
test("Escape leads one step back and keeps the focus", async () => {
  const onChange = vi.fn()
  await render(<Example first={["ur"]} onChange={onChange} />)
  await expect.element(part(/^Üretim/)).toBeVisible()
  part(/^Üretim/)
    .element()
    .focus()
  await userEvent.keyboard("{Escape}")
  expect(onChange).toHaveBeenLastCalledWith([])
  expect(document.activeElement?.textContent).toContain("Üretim")
})
test("an id that is among the small ones is found there", async () => {
  const deep = items.map((one) =>
    one.id === "posta" ? { id: "posta", name: "Posta", parts: [{ id: "a", name: "Kargo", value: 10 }] } : one,
  )
  const onChange = vi.fn()
  await render(<Example items={deep} first={["posta"]} onChange={onChange} />)
  await expect.element(page.getByText("Kargo", { exact: true })).toBeVisible()
  await part(/^Posta/).click()
  expect(onChange).toHaveBeenLastCalledWith([partsRest])
})
test("a part without parts is a button only when the app opens something", async () => {
  const onItemOpen = vi.fn()
  const { rerender } = await render(<Example />)
  await expect.element(page.getByText("Kira", { exact: true })).toBeVisible()
  expect(part(/^Kira/).query()).toBeNull()
  await rerender(<Example onItemOpen={onItemOpen} />)
  await part(/^Kira/).click()
  expect(onItemOpen).toHaveBeenCalledWith("kira")
})
test.each(["ltr", "rtl"])("the largest part stands first, dir=%s", async (dir) => {
  await render(<Example dir={dir} />)
  await expect.element(part(/^Üretim/)).toBeVisible()
  const [first, last] = [part(/^Üretim/), part(/^2 küçük/)].map((one) => one.element().getBoundingClientRect())
  expect(first!.width).toBeGreaterThan(last!.width)
  expect(first!.left < last!.left).toBe(dir === "ltr")
})
test("in little room they lie under each other, high enough for a finger", async () => {
  await render(<Example width={320} />)
  await expect.element(part(/^Üretim/)).toBeVisible()
  const [first, last] = [part(/^Üretim/), part(/^\d küçük/)].map((one) => one.element().getBoundingClientRect())
  expect(first!.bottom).toBeLessThan(last!.top)
  expect(last!.height).toBeGreaterThanOrEqual(39)
})
test("with nothing in it, it says so, and while it waits, it does not", async () => {
  const { rerender } = await render(<Example items={[]} empty="Harcama yok." />)
  await expect.poll(said).toContain("Harcama yok.")
  await rerender(<Example items={[]} empty="Harcama yok." pending />)
  await expect.element(figure()).toHaveAttribute("aria-busy", "true")
  expect(said()).not.toContain("Harcama yok.")
  expect(document.body.innerHTML).not.toContain("NaN")
})
test.each(["light", "dark"])("has no accessibility violations in %s", async (theme) => {
  setTheme(theme)
  const { container } = await render(<Example first={["ur"]} />)
  await settle()
  await expectNoAxeViolations(container)
})
