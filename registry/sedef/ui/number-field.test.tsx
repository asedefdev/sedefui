import * as React from "react"
import { DirectionProvider } from "@base-ui/react/direction-provider"
import { afterEach, expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Field, FieldDescription, FieldError, FieldLabel } from "./field"
import { NumberField } from "./number-field"

const money = { style: "currency", currency: "TRY", maximumFractionDigits: 0 } as const
type Props = {
  value?: number | null
  onValueChange?: (value: number | null) => void
  disabled?: boolean
  defaultValue?: number
}
const Limit = (props: Props) => (
  <NumberField scale min={0} max={400000} step={5000} stops={[120000]} locale="tr-TR" format={money} {...props} />
)
const Days = (props: Props) => (
  <NumberField min={1} max={30} locale="tr-TR" unit="gün" decreaseLabel="Azalt" increaseLabel="Artır" {...props} />
)
const Example = ({ children, invalid = false }: { children: React.ReactNode; invalid?: boolean }) => (
  <form className="w-80">
    <Field name="amount" invalid={invalid}>
      <FieldLabel>Üst sınır</FieldLabel>
      {children}
      <FieldDescription>Bunun altı sorulmaz.</FieldDescription>
      <FieldError match={invalid}>Çok yüksek.</FieldError>
    </Field>
    <button type="reset">Sıfırla</button>
    <button>Kaydet</button>
  </form>
)
const input = () => page.getByRole("textbox", { name: "Üst sınır" })
const bed = () => document.querySelector<HTMLElement>("[data-slot=number-field]")!
const plate = () => document.querySelector<HTMLElement>("[data-slot=number-field-plate]")!
const seen = () => document.querySelector("[data-slot=rolling-number]")!.textContent
const sent = () => new FormData(document.querySelector("form")!).get("amount")
/** Pulls with the mouse from one share of the field to another. */
const pull = async (from: number, to: number, let_go = true) => {
  const box = bed().getBoundingClientRect()
  const at = (share: number, type: string) =>
    bed().dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        pointerId: 1,
        button: 0,
        isPrimary: true,
        clientX: box.left + box.width * share,
        clientY: box.top + box.height / 2,
      }),
    )
  bed().setPointerCapture = () => {}
  at(from, "pointerdown")
  for (let step = 1; step <= 10; step++) {
    at(from + ((to - from) * step) / 10, "pointermove")
    await new Promise(requestAnimationFrame)
  }
  if (let_go) at(to, "pointerup")
}
afterEach(() => {
  document.documentElement.dir = ""
})

test("the label names it, the help describes it, and the form gets the plain number", async () => {
  await render(
    <Example>
      <Limit defaultValue={120000} />
    </Example>,
  )
  await expect.element(input()).toHaveValue("₺120.000")
  await expect.element(input()).toHaveAccessibleDescription("Bunun altı sorulmaz.")
  expect([seen(), sent()]).toEqual(["₺120.000", "120000"])
})
test("a click selects the number for typing, and Tab writes it out", async () => {
  const change = vi.fn()
  await render(
    <Example>
      <Limit defaultValue={120000} onValueChange={change} />
    </Example>,
  )
  await userEvent.click(bed())
  await expect.element(input()).toHaveFocus()
  await userEvent.keyboard("75000{Tab}")
  expect(change).toHaveBeenLastCalledWith(75000)
  expect([seen(), sent()]).toEqual(["₺75.000", "75000"])
})
test("a pull changes it in steps, catches on the usual value, and does not start typing", async () => {
  const change = vi.fn()
  await render(
    <Example>
      <Limit defaultValue={100000} onValueChange={change} />
    </Example>,
  )
  await pull(0.3, 0.355)
  expect(change).toHaveBeenLastCalledWith(120000)
  await pull(0.3, 0.6)
  const last = change.mock.lastCall![0] as number
  expect(last).toBeGreaterThan(200000)
  expect(last % 5000).toBe(0)
  await expect.element(input()).not.toHaveFocus()
  await pull(0.5, 3)
  expect(change).toHaveBeenLastCalledWith(400000)
})
test("in a language from right to left, a pull to the left makes it more", async () => {
  await render(
    <DirectionProvider direction="rtl">
      <div dir="rtl">
        <Example>
          <Limit defaultValue={100000} />
        </Example>
      </div>
    </DirectionProvider>,
  )
  await pull(0.7, 0.4)
  expect(Number(sent())).toBeGreaterThan(150000)
})
test("the plate is as long as the share, and never shorter than high", async () => {
  await render(
    <Example>
      <Limit defaultValue={0} />
    </Example>,
  )
  await settle()
  const width = () => plate().getBoundingClientRect().width
  const least = width()
  expect(least).toBeGreaterThan(plate().getBoundingClientRect().height)
  await userEvent.click(bed())
  await userEvent.keyboard("{End}")
  await expect
    .poll(width)
    .toBeCloseTo(
      bed().clientWidth - 2 * (plate().getBoundingClientRect().left - bed().getBoundingClientRect().left - 1),
      -1,
    )
  expect(sent()).toBe("400000")
})
test("the arrow keys go one step, with Shift ten, with Alt still one", async () => {
  await render(
    <Example>
      <Days defaultValue={3} />
    </Example>,
  )
  await userEvent.click(bed())
  await userEvent.keyboard("{ArrowUp}")
  expect(sent()).toBe("4")
  await userEvent.keyboard("{Shift>}{ArrowUp}{/Shift}")
  expect(sent()).toBe("14")
  await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}")
  expect(sent()).toBe("13")
})
test("the buttons are named, change it, and stop at the limits", async () => {
  await render(
    <Example>
      <Days defaultValue={29} />
    </Example>,
  )
  const more = page.getByRole("button", { name: "Artır" })
  await more.click()
  expect(sent()).toBe("30")
  await expect.element(more).toBeDisabled()
  await page.getByRole("button", { name: "Azalt" }).click()
  expect(sent()).toBe("29")
})
test("steps leave no crumbs", async () => {
  await render(
    <Example>
      <NumberField scale min={0} max={1} step={0.05} locale="en" defaultValue={0.1} />
    </Example>,
  )
  await pull(0.2, 0.41)
  expect(String(sent()).length).toBeLessThan(5)
})
test("an owner can empty it, and a reset brings the first value back", async () => {
  const view = await render(
    <Example>
      <Days value={5} />
    </Example>,
  )
  await view.rerender(
    <Example>
      <Days value={null} />
    </Example>,
  )
  await expect.element(input()).toHaveValue("")
  await view.unmount()
  await render(
    <Example>
      <Days defaultValue={3} />
    </Example>,
  )
  await page.getByRole("button", { name: "Artır" }).click()
  await page.getByRole("button", { name: "Sıfırla" }).click()
  await expect.poll(sent).toBe("3")
})
test("a disabled one is not pulled and not sent", async () => {
  const change = vi.fn()
  await render(
    <Example>
      <Limit defaultValue={100000} disabled onValueChange={change} />
    </Example>,
  )
  await pull(0.3, 0.6)
  expect(change).not.toHaveBeenCalled()
  expect(sent()).toBeNull()
})
test("a wrong one is marked and says why", async () => {
  await render(
    <Example invalid>
      <Limit defaultValue={400000} />
    </Example>,
  )
  await expect.element(input()).toHaveAttribute("aria-invalid", "true")
  await expect.element(input()).toHaveAccessibleDescription(/Çok yüksek/)
})
test.each(["light", "dark"])("has no accessibility violations in %s", async (theme) => {
  setTheme(theme)
  const { container } = await render(
    <>
      <Example>
        <Limit defaultValue={120000} />
      </Example>
      <Example invalid>
        <Days defaultValue={3} />
      </Example>
    </>,
  )
  await settle()
  await expectNoAxeViolations(container)
})
