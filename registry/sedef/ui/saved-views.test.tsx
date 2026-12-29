import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { SavedViews, type SavedViewsLabels, type SavedViewsProps } from "./saved-views"

const labels: SavedViewsLabels = {
  views: "Görünümler",
  changed: (count, names) => `${count} değişiklik: ${names}`,
  none: "Kayıtlı görünüm yok",
  save: "Kaydet",
  saveAs: "Yeni olarak kaydet",
  reset: "Geri dön",
}
const views = [
  { id: "a", name: "Bu hafta", note: "Yalnız sen" },
  { id: "b", name: "Almanya", note: "Finanstaki herkes" },
  { id: "c", name: "İtirazlar", note: "Finanstaki herkes", locked: true },
]
const on = { onValueChange: vi.fn(), onSave: vi.fn(), onSaveAs: vi.fn(), onReset: vi.fn() }
function Views({ value: start = "a", changes = [], ...props }: Partial<SavedViewsProps>) {
  const [value, setValue] = React.useState(start)
  return (
    <main className="w-160 bg-background p-4">
      <SavedViews
        views={views}
        changes={changes}
        locale="tr-TR"
        labels={labels}
        {...on}
        {...props}
        value={value}
        onValueChange={(id) => {
          on.onValueChange(id)
          setValue(id)
        }}
      />
    </main>
  )
}
const show = async (props: Partial<SavedViewsProps> = {}) => {
  for (const one of Object.values(on)) one.mockClear()
  const screen = await render(<Views {...props} />)
  await settle()
  return screen
}
const tab = (name: string) => page.getByRole("tab", { name })
const button = (name: string) => page.getByRole("button", { name, exact: true })

test("says who sees the view while it is as saved, and offers nothing to save", async () => {
  await show()
  await expect.element(tab("Bu hafta")).toHaveAttribute("aria-selected", "true")
  await expect.element(page.getByText("Yalnız sen")).toBeVisible()
  expect(button("Kaydet").element().closest("[inert]")).not.toBeNull()
})
test("says how far it has gone, in words and with their number", async () => {
  await show({ changes: ["ülke", "sıra"] })
  await expect.element(page.getByText("2 değişiklik: ülke ve sıra")).toBeVisible()
  await button("Kaydet").click()
  await button("Yeni olarak kaydet").click()
  await button("Geri dön").click()
  expect(on.onSave).toHaveBeenCalledOnce()
  expect(on.onSaveAs).toHaveBeenCalledOnce()
  expect(on.onReset).toHaveBeenCalledOnce()
})
test("a view of others can only be saved as a new one", async () => {
  await show({ value: "c", changes: ["ülke"] })
  await expect.element(button("Yeni olarak kaydet")).toBeVisible()
  expect(button("Kaydet").elements()).toHaveLength(0)
})
test("a press and the arrow keys choose a view, and only one can be reached with Tab", async () => {
  await show()
  await tab("Almanya").click()
  expect(on.onValueChange).toHaveBeenLastCalledWith("b")
  await userEvent.keyboard("{ArrowRight}")
  expect(on.onValueChange).toHaveBeenLastCalledWith("c")
  await expect.element(tab("İtirazlar")).toHaveFocus()
  expect(document.querySelectorAll("[role=tab][tabindex='0']")).toHaveLength(1)
})
test("nothing moves when the view changes", async () => {
  const screen = await show()
  const box = () => document.querySelector("[data-slot=saved-views]")!.getBoundingClientRect().toJSON()
  const before = [box(), tab("Almanya").element().getBoundingClientRect().toJSON()]
  await screen.rerender(<Views changes={["ülke"]} />)
  await settle()
  expect([box(), tab("Almanya").element().getBoundingClientRect().toJSON()]).toEqual(before)
})
test("without any view the first one can be saved", async () => {
  await show({ views: [], changes: ["ülke"] })
  await expect.element(page.getByText("Kayıtlı görünüm yok")).toBeVisible()
  await button("Yeni olarak kaydet").click()
  expect(on.onSaveAs).toHaveBeenCalledOnce()
  expect(button("Kaydet").elements()).toHaveLength(0)
  expect(button("Geri dön").elements()).toHaveLength(0)
})
test("the chosen one of many is in sight", async () => {
  await show({
    views: Array.from({ length: 30 }, (_, index) => ({ id: String(index), name: `Bölge ${index}` })),
    value: "28",
  })
  const [list, chosen] = [page.getByRole("tablist").element(), tab("Bölge 28").element()].map((one) =>
    one.getBoundingClientRect(),
  )
  expect(chosen!.right).toBeLessThanOrEqual(list!.right + 1)
})
test.each(["light", "dark"])("accessible in %s theme", async (theme) => {
  setTheme(theme)
  await show({ changes: ["ülke"] })
  await expectNoAxeViolations(document.body)
})
