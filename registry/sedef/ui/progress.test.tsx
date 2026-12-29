import { expect, test } from "vitest"
import { page } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Progress, type ProgressLabels, type ProgressProps } from "./progress"

const labels: ProgressLabels = {
  count: (done, total) => (total ? `${total} faturanın ${done} tanesi` : `şimdiye kadar ${done} fatura`),
  waiting: (total) => `${total} fatura`,
  failed: (failed) => `${failed} tanesi okunamadı`,
}
const show = async (props: Partial<ProgressProps> = {}, dir?: "rtl") => {
  const screen = await render(
    <main dir={dir} className="w-100 bg-background p-4">
      <Progress label="Faturalar okunuyor" done={3100} total={12400} locale="tr-TR" labels={labels} {...props} />
    </main>,
  )
  await settle()
  return screen
}
const bar = () => page.getByRole("progressbar", { name: "Faturalar okunuyor" })
const pieces = () => [...bar().element().children].map((one) => one.getBoundingClientRect())

test("says how much is done in the words of the work, and says the same to a screen reader", async () => {
  await show()
  await expect.element(page.getByText("12.400 faturanın 3.100 tanesi")).toBeVisible()
  await expect.element(bar()).toHaveAttribute("aria-valuetext", "12.400 faturanın 3.100 tanesi")
  await expect.element(bar()).toHaveAttribute("aria-valuenow", "3100")
  await expect.element(bar()).toHaveAttribute("aria-valuemax", "12400")
})
test("before it begins it says how much there is", async () => {
  await show({ done: 0, state: "waiting" })
  await expect.element(page.getByText("12.400 fatura", { exact: true })).toBeVisible()
})
test.each([undefined, "rtl"] as const)("what failed lies behind what went well, dir=%s", async (dir) => {
  await show({ done: 6200, failed: 1240 }, dir)
  await expect.element(page.getByText("1.240 tanesi okunamadı")).toBeVisible()
  const box = bar().element().getBoundingClientRect()
  const [good, bad] = pieces()
  expect(good!.width / box.width).toBeCloseTo(0.4, 1)
  expect(bad!.width / box.width).toBeCloseTo(0.1, 1)
  if (dir) expect(bad!.right).toBeLessThan(good!.left)
  else expect(bad!.left).toBeGreaterThan(good!.right)
})
test("nothing moves when the first one fails, or when the note comes", async () => {
  const screen = await show({ note: "Yaklaşık 40 saniye" })
  const height = () => document.querySelector<HTMLElement>("[data-slot=progress]")!.offsetHeight
  const before = height()
  await screen.rerender(
    <main className="w-100 bg-background p-4">
      <Progress label="Faturalar okunuyor" done={3100} total={12400} failed={3} locale="tr-TR" labels={labels} />
    </main>,
  )
  expect(height()).toBe(before)
})
test("without a total it still counts, and claims no share", async () => {
  await show({ total: undefined })
  await expect.element(page.getByText("şimdiye kadar 3.100 fatura")).toBeVisible()
  await expect.element(bar()).not.toHaveAttribute("aria-valuenow")
  await expect.element(bar()).not.toHaveAttribute("aria-valuemax")
})
test("a job without anything to do is no error", async () => {
  await show({ done: 0, total: 0, state: "done" })
  expect(pieces()[0]!.width).toBe(0)
})
test.each(["light", "dark"])("accessible in %s theme", async (theme) => {
  setTheme(theme)
  await show({ failed: 12, note: "Bu sayfayı kapatabilirsin" })
  await expectNoAxeViolations(document.body)
})
