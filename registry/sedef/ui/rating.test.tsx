import { DirectionProvider } from "@base-ui/react/direction-provider"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Field, FieldError, FieldLabel, FieldLegend, FieldSet } from "./field"
import { Rating, type RatingProps, RatingValue } from "./rating"

const words = ["Hiç", "Az", "İdare eder", "Çok", "Tam aradığım"]
const Example = (props: Partial<RatingProps>) => (
  <form>
    <Field name="useful">
      <FieldLabel>Rapor işine yaradı mı?</FieldLabel>
      <Rating words={words} placeholder="Bir inci seç" {...props} />
    </Field>
    <button type="reset">Sıfırla</button>
  </form>
)
const group = () => page.getByRole("radiogroup", { name: "Rapor işine yaradı mı?" })
const radio = (name: string) => page.getByRole("radio", { name, exact: true })
const full = () => document.querySelectorAll("[data-pearl=on]").length
const said = () => [...document.querySelectorAll("[data-slot=rating-word] > [data-on]")].map((one) => one.textContent)
const sent = () => new FormData(document.querySelector("form")!).get("useful")

test("a legend names it, too", async () => {
  await render(
    <Field name="useful">
      <FieldSet>
        <FieldLegend>Rapor işine yaradı mı?</FieldLegend>
        <Rating words={words} />
      </FieldSet>
    </Field>,
  )
  await expect.element(group()).toBeVisible()
})
test("the label names the group, and each pearl is named by its word", async () => {
  await render(<Example />)
  await expect.element(group()).toBeVisible()
  for (const word of words) await expect.element(radio(word)).not.toBeChecked()
  expect([full(), said(), sent()]).toEqual([0, ["Bir inci seç"], null])
})
test("it works on its own, too", async () => {
  await render(<Rating aria-label="Rapor işine yaradı mı?" words={words} defaultValue={2} />)
  await expect.element(group()).toBeVisible()
  await expect.element(radio("Az")).toBeChecked()
})
test("a click on the label chooses nothing", async () => {
  const change = vi.fn()
  await render(<Example onValueChange={change} />)
  await page.getByText("Rapor işine yaradı mı?").click()
  expect(change).not.toHaveBeenCalled()
  expect(full()).toBe(0)
})
test("a tap fills the pearls up to it, says the word and sends the number", async () => {
  const change = vi.fn()
  await render(<Example onValueChange={change} />)
  await radio("Çok").click()
  expect([full(), said(), sent()]).toEqual([4, ["Çok"], "4"])
  await radio("Çok").click()
  expect(change.mock.calls).toEqual([[4]])
  await expect.element(radio("Çok")).toHaveFocus()
})
test("pulling along the string shows what it would be, and only letting go chooses", async () => {
  const change = vi.fn()
  await render(<Example onValueChange={change} />)
  const root = group().element() as HTMLElement
  root.setPointerCapture = () => {}
  const at = (type: string, word: string) => {
    const box = radio(word).element().getBoundingClientRect()
    root.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        pointerId: 1,
        button: 0,
        clientX: box.left + box.width / 2,
        clientY: box.top + 5,
      }),
    )
  }
  at("pointerdown", "Az")
  await expect.poll(full).toBe(2)
  at("pointermove", "Tam aradığım")
  await expect.poll(said).toEqual(["Tam aradığım"])
  expect(change).not.toHaveBeenCalled()
  at("pointerup", "Tam aradığım")
  await expect.poll(() => change.mock.calls).toEqual([[5]])
})
test.each([
  ["ltr", "{ArrowRight}"],
  ["rtl", "{ArrowLeft}"],
] as const)("the arrow keys choose in %s, and Tab reaches it once", async (dir, more) => {
  await render(
    <DirectionProvider direction={dir}>
      <div dir={dir}>
        <Example defaultValue={2} />
      </div>
    </DirectionProvider>,
  )
  await userEvent.keyboard("{Tab}")
  await expect.element(radio("Az")).toHaveFocus()
  await userEvent.keyboard(more)
  await expect.element(radio("İdare eder")).toBeChecked()
  await userEvent.keyboard("{Tab}")
  await expect.element(page.getByRole("button", { name: "Sıfırla" })).toHaveFocus()
  expect(sent()).toBe("3")
})
test("nothing moves when the word changes, and a reset empties it", async () => {
  await render(<Example />)
  const width = () => document.querySelector("[data-slot=rating]")!.getBoundingClientRect().width
  const before = width()
  await radio("Hiç").click()
  expect(width()).toBe(before)
  await page.getByRole("button", { name: "Sıfırla" }).click()
  await expect.poll(full).toBe(0)
})
test("a disabled one cannot be changed", async () => {
  const change = vi.fn()
  await render(<Example disabled defaultValue={2} onValueChange={change} />)
  await radio("Çok").click({ force: true })
  expect(change).not.toHaveBeenCalled()
  expect(sent()).toBeNull()
})
test("the pearls grow, and an average fills one in part", async () => {
  await render(<RatingValue value={3.6} aria-label="5 üzerinden 3,6" />)
  await expect.element(page.getByRole("img", { name: "5 üzerinden 3,6" })).toBeVisible()
  const sizes = [...document.querySelectorAll<HTMLElement>("[data-slot=rating-value] > *")].map(
    (one) => one.offsetWidth,
  )
  expect(sizes).toEqual(sizes.toSorted((a, b) => a - b))
  expect(sizes[4]).toBeGreaterThan(sizes[0]! * 1.8)
  expect(full()).toBe(4)
  expect(document.querySelectorAll<HTMLElement>("[data-pearl]")[3]!.style.clipPath).toMatch(/^inset\(0(px)? 40%/)
})
test.each(["light", "dark"])("has no accessibility violations in %s", async (theme) => {
  setTheme(theme)
  const { container } = await render(
    <>
      <Example defaultValue={3} />
      <RatingValue value={3.6} aria-label="5 üzerinden 3,6" />
    </>,
  )
  await settle()
  await expectNoAxeViolations(container)
})
test("a wrong one is marked and says why", async () => {
  await render(
    <Field invalid>
      <FieldLabel>Rapor işine yaradı mı?</FieldLabel>
      <Rating words={words} />
      <FieldError match>Bir inci seç.</FieldError>
    </Field>,
  )
  await expect.element(group()).toHaveAttribute("aria-invalid", "true")
  await expect.element(group()).toHaveAccessibleDescription("Bir inci seç.")
})
