import { expect, test } from "vitest"
import { page } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Avatar, AvatarFallback } from "./avatar"
import { Usage, type UsagePart, type UsageProps } from "./usage"

const labels = { near: "Az kaldı", over: "Hakkın bitti", empty: "Henüz kullanılmadı." }
const parts = (...values: number[]): UsagePart[] =>
  values.map((value, index) => ({
    id: String(index),
    name: `Bot ${index + 1}`,
    face: (
      <Avatar kind="agent" size="sm">
        <AvatarFallback>B</AvatarFallback>
      </Avatar>
    ),
    value,
  }))
const show = async (props: Partial<UsageProps> & { value: number }, dir?: "rtl") => {
  const screen = await render(
    <main dir={dir} className="w-80 bg-card p-4">
      <Usage period="Bu ay" reset="Her ayın birinde sıfırlanır." locale="tr-TR" labels={labels} {...props} />
    </main>,
  )
  await settle()
  return screen
}
const meter = () => page.getByRole("meter", { name: "Bu ay" })
const shown = (text: string) =>
  getComputedStyle(page.getByText(text, { exact: true }).element().closest("[data-slot=badge]")!).opacity
const pieces = () => [...document.querySelectorAll("[data-slot=usage-part]")].map((one) => one.getBoundingClientRect())
const fill = () => meter().element().firstElementChild!.getBoundingClientRect()

test("it is a meter that says its share in the language of the user", async () => {
  await show({ value: 42, parts: parts(30, 12) })
  await expect.element(meter()).toHaveAttribute("aria-valuenow", "42")
  await expect.element(meter()).toHaveAttribute("aria-valuetext", "%42")
  await expect.element(page.getByText("Her ayın birinde sıfırlanır.")).toBeVisible()
  expect([shown("Az kaldı"), shown("Hakkın bitti")]).toEqual(["0", "0"])
})
test("less than one percent is not nothing", async () => {
  await show({ value: 0.3, parts: parts(0.3) })
  await expect.element(meter()).toHaveAttribute("aria-valuetext", "<%1")
  expect(fill().width).toBeGreaterThan(5)
  expect(pieces()[0]!.width).toBeGreaterThan(5)
})
test("nothing used yet is said in words", async () => {
  await show({ value: 0 })
  await expect.element(page.getByText("Henüz kullanılmadı.")).toBeVisible()
  await expect.element(meter()).toHaveAttribute("aria-valuetext", "%0")
  expect(fill().width).toBe(0)
})
test.each([
  [79.6, undefined, "%79"],
  [80, "Az kaldı", "%80, Az kaldı"],
  [99.7, "Az kaldı", "%99, Az kaldı"],
  [100, "Hakkın bitti", "%100, Hakkın bitti"],
] as const)("at %s it says %s", async (value, word, text) => {
  await show({ value })
  await expect.element(meter()).toHaveAttribute("aria-valuetext", text)
  for (const one of [labels.near, labels.over]) expect(shown(one)).toBe(one === word ? "1" : "0")
})
test("the app says where the warning begins", async () => {
  await show({ value: 60, warnFrom: 50 })
  expect(shown("Az kaldı")).toBe("1")
})
test.each([undefined, "rtl"] as const)(
  "the parts follow each other and end where the bar ends, although they are rounded, dir=%s",
  async (dir) => {
    await show({ value: 40, parts: parts(23, 12, 7) }, dir)
    const [first, second, third] = pieces()
    const [start, end] = dir ? (["right", "left"] as const) : (["left", "right"] as const)
    expect(first![start]).toBeCloseTo(fill()[start], 0)
    expect(second![start]).toBeCloseTo(first![end], 0)
    expect(third![end]).toBeCloseTo(fill()[end], 0)
  },
)
test("the smallest part stays inside at the very end", async () => {
  await show({ value: 100, parts: parts(99.8, 0.2) })
  expect(pieces()[1]!.right).toBeLessThanOrEqual(meter().element().getBoundingClientRect().right + 0.5)
})
test("what is deleted has no face, and its name stands below the others", async () => {
  await show({ value: 30, parts: [...parts(20), { id: "gone", name: "Silinenler", value: 10 }] })
  const left = (name: string) => page.getByText(name).element().getBoundingClientRect().left
  expect(left("Silinenler")).toBe(left("Bot 1"))
})
test("twenty parts with long names fit", async () => {
  await show({
    value: 100,
    parts: parts(...Array.from({ length: 20 }, () => 5)).map((one) => ({ ...one, name: one.name.repeat(12) })),
  })
  const box = document.querySelector("[data-slot=usage]")!
  expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
})
test.each(["light", "dark"])("accessible in %s theme", async (theme) => {
  setTheme(theme)
  await show({ value: 85, parts: parts(50, 35) })
  await expectNoAxeViolations(document.body)
})
