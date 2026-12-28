import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import {
  type UnsavedChange,
  UnsavedChanges,
  type UnsavedChangesLabels,
  type UnsavedChangesProps,
  useUnsavedWarning,
} from "./unsaved-changes"

const labels: UnsavedChangesLabels = {
  title: "Kaydedilmemiş değişiklikler",
  changes: (count) => `${count} değişiklik kaydedilmedi`,
  clashes: (count) => `${count} seçim gerekiyor`,
  see: "Göster",
  save: "Kaydet",
  discard: "Vazgeç",
  undo: (label) => `${label}: geri al`,
  mine: "Seninki",
  other: (name, when) => `${name} bunu ${when} değiştirdi.`,
  leave: (count) => `${count} değişiklik kaybolur. Çıkılsın mı?`,
  stay: "Burada kal",
  leaveAnyway: "Yine de çık",
}
const day: UnsavedChange = { id: "day", label: "Teslim günü", from: "Salı", to: "Perşembe" }
const minimum: UnsavedChange = {
  id: "minimum",
  label: "En az sipariş",
  from: "500 koli",
  to: "750 koli",
  other: { name: "Stok ajanı", value: "600 koli", when: "2 dk önce" },
}
const calls = {
  onUndo: vi.fn(),
  onChoose: vi.fn(),
  onSave: vi.fn(),
  onDiscard: vi.fn(),
  onStay: vi.fn(),
  onLeave: vi.fn(),
}
function Mine(props: Partial<UnsavedChangesProps>) {
  const [choice, setChoice] = React.useState<"mine" | "other">()
  return (
    <main className="w-200 bg-background p-4">
      <input aria-label="Alan" />
      <UnsavedChanges
        {...calls}
        labels={labels}
        {...props}
        changes={(props.changes ?? []).map((one) => (one.other ? { ...one, choice } : one))}
        onChoose={(id, next) => {
          calls.onChoose(id, next)
          setChoice(next)
        }}
      />
    </main>
  )
}
const start = async (props: Partial<UnsavedChangesProps>) => {
  for (const call of Object.values(calls)) call.mockClear()
  const screen = await render(<Mine {...props} />)
  await settle()
  return screen
}
const bar = () => document.querySelector<HTMLElement>("[data-slot=unsaved-changes]")!
const button = (name: string) => page.getByRole("button", { name, exact: true })

test("it keeps its place, so nothing moves when it comes and goes", async () => {
  const screen = await start({ changes: [] })
  const main = document.querySelector("main")!
  const height = main.offsetHeight
  expect(bar().inert).toBe(true)
  await screen.rerender(<Mine changes={[day]} />)
  await settle()
  expect(bar().inert).toBe(false)
  expect(main.offsetHeight).toBe(height)
  await button("Göster").click()
  await settle()
  expect(main.offsetHeight).toBe(height)
})
test("it says what became what, and each goes back alone", async () => {
  await start({ changes: [day] })
  await expect.element(page.getByRole("status")).toHaveTextContent("1 değişiklik kaydedilmedi")
  await button("Göster").click()
  expect(page.getByRole("listitem").element().textContent).toContain("Salı → Perşembe")
  await button("Teslim günü: geri al").click()
  expect(calls.onUndo).toHaveBeenCalledWith("day")
  await button("Kaydet").click()
  expect(calls.onSave).toHaveBeenCalledOnce()
})
test("it is not saved over somebody else before a person has chosen", async () => {
  await start({ changes: [day, minimum] })
  await button("Kaydet").click()
  expect(calls.onSave).not.toHaveBeenCalled()
  await expect.element(button("1 seçim gerekiyor")).toHaveAttribute("aria-expanded", "true")
  await settle()
  await page.getByRole("radio", { name: /600 koli/ }).click()
  expect(calls.onChoose).toHaveBeenCalledWith("minimum", "other")
  await button("Kaydet").click()
  expect(calls.onSave).toHaveBeenCalledOnce()
})
test("it asks before leaving, takes the focus and gives it back", async () => {
  const screen = await start({ changes: [day] })
  const field = page.getByRole("textbox", { name: "Alan" })
  await field.click()
  await screen.rerender(<Mine changes={[day]} isLeaving />)
  await expect.element(button("Burada kal")).toHaveFocus()
  await expect.element(page.getByRole("status")).toHaveTextContent("1 değişiklik kaybolur. Çıkılsın mı?")
  await userEvent.keyboard("{Escape}")
  expect(calls.onStay).toHaveBeenCalledOnce()
  await screen.rerender(<Mine changes={[day]} />)
  await expect.element(field).toHaveFocus()
})
test("nothing can be pressed while it saves", async () => {
  await start({ changes: [day], isSaving: true })
  await expect.element(button("Kaydet")).toHaveAttribute("aria-busy", "true")
  await expect.element(button("Vazgeç")).toBeDisabled()
})
test("what it said stays while it goes away", async () => {
  const screen = await start({ changes: [], note: "Kaydedildi" })
  await expect.element(page.getByRole("status")).toHaveTextContent("Kaydedildi")
  await screen.rerender(<Mine changes={[]} />)
  expect(bar().textContent).toContain("Kaydedildi")
  expect(bar().inert).toBe(true)
})
test("the browser asks before the page goes, but only while something is not saved", async () => {
  function One({ isDirty }: { isDirty: boolean }) {
    useUnsavedWarning(isDirty)
    return null
  }
  const asks = () => {
    const event = new Event("beforeunload", { cancelable: true })
    window.dispatchEvent(event)
    return event.defaultPrevented
  }
  const screen = await render(<One isDirty />)
  expect(asks()).toBe(true)
  await screen.rerender(<One isDirty={false} />)
  expect(asks()).toBe(false)
})
test.each(["light", "dark"])("accessible in %s theme", async (theme) => {
  setTheme(theme)
  await start({ changes: [day, minimum] })
  await button("Kaydet").click()
  await settle()
  await expectNoAxeViolations(document.querySelector("main")!)
})
