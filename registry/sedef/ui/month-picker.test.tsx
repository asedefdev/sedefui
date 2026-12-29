import { DirectionProvider } from "@base-ui/react/direction-provider"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Field, FieldError, FieldLabel } from "./field"
import { MonthGrid, MonthPicker, type MonthPickerProps } from "./month-picker"

function Example({ invalid = false, ...props }: Partial<MonthPickerProps> & { invalid?: boolean }) {
  return (
    <form>
      <Field name="period" invalid={invalid}>
        <FieldLabel>Dönem</FieldLabel>
        <MonthPicker
          locale="tr-TR"
          now="2026-12"
          placeholder="Ay seç"
          previousLabel="Önceki yıl"
          nextLabel="Sonraki yıl"
          {...props}
        />
        <FieldError match={invalid}>Bir dönem seç.</FieldError>
      </Field>
      <button type="reset">Sıfırla</button>
    </form>
  )
}
const trigger = () => page.getByRole("button", { name: /^Dönem/ })
const month = (name: string) => page.getByRole("button", { name, exact: true })
const panel = () => document.querySelector("[data-slot=month-picker-content][data-open]")
const sent = () => new FormData(document.querySelector("form")!).getAll("period")
const chosen = () =>
  [...document.querySelectorAll("[data-month][data-in]")].map((one) => one.firstElementChild!.textContent)
const focused = () => document.activeElement?.querySelector(".sr-only")?.textContent
const open = async () => {
  await trigger().click()
  await expect.poll(panel).toBeTruthy()
  await settle()
}
/** Presses on one month and lets go on another. */
const drag = async (from: string, to: string) => {
  const at = (name: string, type: string) => {
    const element = month(name).element() as HTMLElement
    const box = element.getBoundingClientRect()
    element.releasePointerCapture = () => {}
    element.dispatchEvent(
      new PointerEvent(type, {
        bubbles: type !== "pointerenter",
        pointerId: 1,
        button: 0,
        clientX: box.left + box.width / 2,
        clientY: box.top + box.height / 2,
      }),
    )
  }
  at(from, "pointerdown")
  at(to, "pointerover")
  await new Promise(requestAnimationFrame)
  at(to, "pointerup")
}

test("says the months in the words of the language, as part of its name", async () => {
  await render(<Example range defaultValue="2026-10/2026-12" />)
  await expect.element(trigger()).toHaveAccessibleName(/Dönem Ekim ?– ?Aralık 2026/)
  expect(sent()).toEqual(["2026-10/2026-12"])
})
test("a click picks one month, closes and gives the focus back", async () => {
  const change = vi.fn()
  await render(<Example onValueChange={change} />)
  await expect.element(trigger()).toHaveTextContent("Ay seç")
  await open()
  expect(focused()).toBe("Aralık 2026")
  await month("Mart 2026").click()
  expect(change.mock.calls).toEqual([["2026-03"]])
  await expect.poll(panel).toBeNull()
  await expect.element(trigger()).toHaveFocus()
  expect(sent()).toEqual(["2026-03"])
})
test("one stroke picks several months, in either direction", async () => {
  const change = vi.fn()
  await render(
    <MonthGrid
      range
      locale="tr-TR"
      now="2026-12"
      defaultValue="2026-12/2026-12"
      onValueChange={change}
      previousLabel="Önceki yıl"
      nextLabel="Sonraki yıl"
    />,
  )
  await drag("Mayıs 2026", "Şubat 2026")
  expect(change.mock.calls).toEqual([["2026-02/2026-05"]])
  expect(chosen()).toEqual(["Şubat 2026", "Mart 2026", "Nisan 2026", "Mayıs 2026"])
})
test("two clicks pick them, too, also over the end of the year", async () => {
  await render(<Example range defaultValue="2026-10/2026-12" />)
  await open()
  await month("Kasım 2026").click()
  expect(panel()).toBeTruthy()
  await page.getByRole("button", { name: "Sonraki yıl" }).click()
  await month("Şubat 2027").click()
  await expect.poll(sent).toEqual(["2026-11/2027-02"])
})
test("a quarter is one click", async () => {
  await render(<Example range quarterLabel={(quarter) => `${quarter}. çeyrek`} />)
  await open()
  await month("2. çeyrek").click()
  await expect.poll(sent).toEqual(["2026-04/2026-06"])
})
test("the keyboard goes by month, by row and by year, and Escape forgets the first end before it closes", async () => {
  await render(<Example range defaultValue="2026-05/2026-05" />)
  await open()
  expect(focused()).toBe("Mayıs 2026")
  for (const [key, name] of [
    ["ArrowRight", "Haziran 2026"],
    ["ArrowDown", "Eylül 2026"],
    ["PageDown", "Eylül 2027"],
    ["PageUp", "Eylül 2026"],
  ]) {
    await userEvent.keyboard(`{${key}}`)
    await expect.poll(focused).toBe(name)
  }
  await userEvent.keyboard("{Enter}")
  await expect.poll(chosen).toEqual(["Eylül 2026"])
  await userEvent.keyboard("{Escape}")
  await expect.poll(chosen).toEqual(["Mayıs 2026"])
  expect(panel()).toBeTruthy()
  await userEvent.keyboard("{Enter}")
  await userEvent.keyboard("{ArrowRight}")
  await expect.poll(focused).toBe("Ekim 2026")
  await userEvent.keyboard("{Enter}")
  await expect.poll(sent).toEqual(["2026-09/2026-10"])
})
test("in a language from right to left, the left arrow goes on", async () => {
  await render(
    <DirectionProvider direction="rtl">
      <div dir="rtl">
        <MonthGrid locale="en" now="2026-12" defaultValue="2026-05" previousLabel="Before" nextLabel="After" />
      </div>
    </DirectionProvider>,
  )
  ;(month("May 2026").element() as HTMLElement).focus()
  await userEvent.keyboard("{ArrowLeft}")
  await expect.poll(focused).toBe("June 2026")
})
test("months out of reach are off, and so is the year behind them", async () => {
  await render(<Example defaultValue="2026-06" min="2026-03" max="2026-10" />)
  await open()
  await expect.element(month("Şubat 2026")).toBeDisabled()
  await expect.element(month("Mart 2026")).toBeEnabled()
  await expect.element(month("Kasım 2026")).toBeDisabled()
  await expect.element(page.getByRole("button", { name: "Sonraki yıl" })).toHaveAttribute("aria-disabled", "true")
})
test("the choice can be removed, and a reset brings the first one back", async () => {
  const change = vi.fn()
  await render(<Example defaultValue="2026-06" clearLabel="Temizle" onValueChange={change} />)
  await open()
  await page.getByRole("button", { name: "Temizle" }).click()
  expect(change).toHaveBeenLastCalledWith("")
  await expect.element(trigger()).toHaveTextContent("Ay seç")
  await page.getByRole("button", { name: "Sıfırla" }).click()
  await expect.poll(sent).toEqual(["2026-06"])
})
test("a text that is no month counts as nothing, and a disabled one is not sent", async () => {
  await render(<Example value="soon" />)
  await expect.element(trigger()).toHaveTextContent("Ay seç")
  expect(sent()).toEqual([""])
  await render(<Example disabled defaultValue="2026-06" />)
  await expect.element(trigger().last()).toBeDisabled()
  expect(new FormData(document.querySelectorAll("form")[1]!).getAll("period")).toEqual([])
})
test.each(["light", "dark"])("has no accessibility violations in %s", async (theme) => {
  setTheme(theme)
  await render(
    <Example
      invalid
      range
      defaultValue="2026-10/2026-12"
      clearLabel="Temizle"
      quarterLabel={(quarter) => `${quarter}. çeyrek`}
    />,
  )
  await expect.element(trigger()).toHaveAttribute("aria-invalid", "true")
  await expect.element(trigger()).toHaveAccessibleDescription("Bir dönem seç.")
  await open()
  await expectNoAxeViolations(document.body)
})
