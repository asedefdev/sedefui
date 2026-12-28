import * as React from "react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Button } from "./button"
import { Dialog, DialogContent, DialogTitle } from "./dialog"
import { Toaster, toast } from "./toast"

const region = () => page.getByRole("region", { name: "Bildirimler" })
/** Until it has focus, an error is hidden from screen readers, because an alert with the same text announces it. */
const cards = () =>
  page.getByRole("dialog", { includeHidden: true }).or(page.getByRole("alertdialog", { includeHidden: true }))
const shown = (title: string) => cards().filter({ hasText: title })
const show = async (children?: React.ReactNode) =>
  render(
    <>
      {children}
      <Toaster label="Bildirimler" closeLabel="Kapat" />
    </>,
  )
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] })
})
afterEach(async () => {
  vi.useRealTimers()
  await page.viewport(1024, 768)
})

test("toast.add works outside React and is announced", async () => {
  await show()
  toast.add({ title: "Sayfa kaydedildi", description: "Herkes görebilir." })
  await expect.element(shown("Sayfa kaydedildi")).toHaveAccessibleName("Sayfa kaydedildi")
  await expect.element(shown("Sayfa kaydedildi")).toHaveAccessibleDescription("Herkes görebilir.")
  expect(region().element().getAttribute("aria-live")).toBe("polite")
})
test("an error is announced at once", async () => {
  await show()
  toast.add({ title: "Sayfa kaydedilemedi", type: "error" })
  await expect.element(page.getByRole("alert")).toHaveTextContent("Sayfa kaydedilemedi")
})
test("a success toast closes after 5 seconds, but waits while hovered or focused", async () => {
  await show()
  toast.add({ title: "Kaydedildi", type: "success" })
  await expect.element(shown("Kaydedildi")).toBeVisible()
  await shown("Kaydedildi").hover()
  vi.advanceTimersByTime(6000)
  await settle()
  await expect.element(shown("Kaydedildi")).toBeVisible()
  await userEvent.unhover(shown("Kaydedildi"))
  await userEvent.keyboard("{F6}")
  vi.advanceTimersByTime(6000)
  await settle()
  await expect.element(shown("Kaydedildi")).toBeVisible()
  await userEvent.keyboard("{F6}")
  vi.advanceTimersByTime(4000)
  await settle()
  await expect.element(shown("Kaydedildi")).toBeVisible()
  vi.advanceTimersByTime(2000)
  await expect.element(shown("Kaydedildi")).not.toBeInTheDocument()
})
test("errors and toasts with an action stay until closed", async () => {
  const undo = vi.fn()
  await show()
  toast.add({ title: "Bağlantı yok", type: "error" })
  toast.add({ title: "Üye silindi", action: { label: "Geri al", onClick: undo } })
  await expect.element(shown("Üye silindi")).toBeVisible()
  vi.advanceTimersByTime(60_000)
  await settle()
  await expect.element(shown("Bağlantı yok")).toBeVisible()
  await page.getByRole("button", { name: "Geri al" }).click()
  expect(undo).toHaveBeenCalledOnce()
  await expect.element(shown("Üye silindi")).not.toBeInTheDocument()
  await shown("Bağlantı yok").getByRole("button", { name: "Kapat", includeHidden: true }).click()
  await expect.element(shown("Bağlantı yok")).not.toBeInTheDocument()
})
test("toast.close closes one toast", async () => {
  await show()
  const id = toast.add({ title: "Yükleniyor", type: "error" })
  toast.add({ title: "Diğeri", type: "error" })
  await expect.element(shown("Yükleniyor")).toBeVisible()
  toast.close(id)
  await expect.element(shown("Yükleniyor")).not.toBeInTheDocument()
  await expect.element(shown("Diğeri")).toBeVisible()
})
test("F6 moves focus to the toasts, and closing returns it", async () => {
  await show(<Button>Kaydet</Button>)
  const button = page.getByRole("button", { name: "Kaydet" })
  toast.add({ title: "Hata", type: "error" })
  await expect.element(shown("Hata")).toBeVisible()
  ;(button.element() as HTMLElement).focus()
  await userEvent.keyboard("{F6}")
  await expect.poll(() => document.activeElement).toBe(region().element())
  await userEvent.keyboard("{Tab}")
  await expect.poll(() => document.activeElement).toBe(shown("Hata").element())
  await userEvent.keyboard("{Escape}")
  await expect.element(shown("Hata")).not.toBeInTheDocument()
  await expect.poll(() => document.activeElement).toBe(button.element())
})
test("the fourth toast hides the oldest instead of covering the screen", async () => {
  await show()
  for (const title of ["Bir", "İki", "Üç", "Dört"]) toast.add({ title, type: "error" })
  await expect.element(shown("Dört")).toBeVisible()
  const titles = () =>
    cards()
      .elements()
      .filter((element) => element.checkVisibility({ visibilityProperty: true }))
      .map((element) => element.querySelector("h2")!.textContent)
  await expect.poll(titles).toHaveLength(3)
  expect(titles()).not.toContain("Bir")
  await shown("Dört").getByRole("button", { name: "Kapat", includeHidden: true }).click()
  await expect.element(shown("Bir")).toBeVisible()
})
test("stays inside a 375 pixel wide screen with a long Turkish title", async () => {
  await page.viewport(375, 667)
  await show()
  toast.add({
    title: "Değerlendirilemeyeceklerdenmişsinizcesine".repeat(2),
    description: "Sayfa yayınlanmadan önce onay bekliyor.",
    type: "warning",
  })
  await expect.element(page.getByRole("dialog")).toBeVisible()
  await settle()
  const element = page.getByRole("dialog").element()
  const { left, right, bottom } = element.getBoundingClientRect()
  expect(left >= 0 && right <= 375 && bottom <= 667 && element.scrollWidth <= element.clientWidth).toBe(true)
})
test("closing a toast leaves an open Dialog open", async () => {
  await show(
    <Dialog defaultOpen>
      <DialogContent>
        <DialogTitle>Davet</DialogTitle>
      </DialogContent>
    </Dialog>,
  )
  toast.add({ title: "Hata", type: "error" })
  await expect.element(page.getByText("Hata").last()).toBeVisible()
  await settle()
  const close = document.querySelector<HTMLElement>("[data-slot=toast-close]")!
  await userEvent.click(close)
  await expect.poll(() => document.querySelector("[data-slot=toast]")).toBeNull()
  await expect.element(page.getByRole("dialog", { name: "Davet" })).toBeVisible()
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  vi.useRealTimers()
  setTheme(theme)
  await show()
  toast.add({ title: "Kaydedildi", description: "Herkes görebilir.", type: "success" })
  toast.add({ title: "Süre doluyor", type: "warning" })
  toast.add({ title: "Silinemedi", type: "error", action: { label: "Tekrar dene", onClick: () => {} } })
  await expect.element(shown("Kaydedildi")).toBeVisible()
  await settle()
  await expectNoAxeViolations(document.body)
})

test("shows a toast that was added before the Toaster was there", async () => {
  function Page() {
    React.useEffect(() => {
      toast.add({ title: "Hoş geldiniz" })
    }, [])
    return null
  }
  const early = toast.add({ title: "Vazgeçildi" })
  toast.close(early)
  await show(<Page />)
  await expect.element(shown("Hoş geldiniz")).toBeVisible()
  expect(cards().elements()).toHaveLength(1)
})
