import * as React from "react"
import { beforeEach, expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { DirectionProvider } from "@base-ui/react/direction-provider"
import { Field, FieldLabel } from "./field"
import { TimeField } from "./time-field"

const range = {
  range: true,
  locale: "tr-TR",
  startLabel: "Başlangıç",
  endLabel: "Bitiş",
  "aria-label": "Görüşme",
} as const
const busy = {
  busy: [{ start: "10:00", end: "12:00", label: "Fiyatlar" }],
  statusLabel: (minutes: number, clash?: { label: string; range: string }) =>
    clash ? `Dolu: ${clash.label}, ${clash.range}` : `Boş, ${minutes}`,
}
const track = () => document.querySelector<HTMLElement>("[data-slot=time-field-track]")!
const input = (name: string | RegExp) => page.getByRole("textbox", { name })
beforeEach(() => page.viewport(600, 500))

/** Pulls between two times of the shown day, 8 to 20. */
async function pull(from: number, to: number, isRtl = false) {
  const box = track().getBoundingClientRect()
  const x = (hour: number) => {
    const share = ((hour - 8) / 12) * box.width
    return isRtl ? box.right - share : box.left + share
  }
  const fire = (name: string, hour: number) =>
    track().dispatchEvent(
      new PointerEvent(name, {
        bubbles: true,
        cancelable: true,
        pointerId: 1,
        button: 0,
        clientX: x(hour),
        clientY: box.top + 8,
      }),
    )
  track().setPointerCapture = () => {}
  fire("pointerdown", from)
  for (let step = 1; step <= 5; step++) {
    fire("pointermove", from + ((to - from) * step) / 5)
    await new Promise(requestAnimationFrame)
  }
  fire("pointerup", to)
}

test.each([
  ["930", "09:30"],
  ["14.05", "14:05"],
  ["2pm", "14:00"],
  ["7", "07:00"],
])("typed %s becomes %s", async (typed, value) => {
  const onValueChange = vi.fn()
  await render(<TimeField locale="tr-TR" aria-label="Saat" onValueChange={onValueChange} />)
  await input("Saat").fill(typed)
  await userEvent.keyboard("{Enter}")
  expect(onValueChange).toHaveBeenCalledExactlyOnceWith(value)
  await expect.element(input("Saat")).toHaveValue(value.replace(":", "."))
})
test("what is no time, and Escape, leave the value alone", async () => {
  const onValueChange = vi.fn()
  await render(<TimeField locale="tr-TR" aria-label="Saat" defaultValue="09:00" onValueChange={onValueChange} />)
  await input("Saat").fill("yarın")
  await userEvent.keyboard("{Enter}")
  await expect.element(input("Saat")).toHaveValue("09.00")
  await input("Saat").fill("11")
  await userEvent.keyboard("{Escape}")
  await expect.element(input("Saat")).toHaveValue("09.00")
  expect(onValueChange).not.toHaveBeenCalled()
})
test("the arrow keys go by a step, and stay in the day", async () => {
  await render(<TimeField locale="tr-TR" aria-label="Saat" step={30} defaultValue="23:00" />)
  await input("Saat").click()
  await userEvent.keyboard("{ArrowUp}{ArrowUp}{ArrowUp}")
  await expect.element(input("Saat")).toHaveValue("23.30")
  await userEvent.keyboard("{ArrowDown}")
  await expect.element(input("Saat")).toHaveValue("23.00")
})
test("a later beginning takes the end along, and an end can be midnight", async () => {
  const onValueChange = vi.fn()
  await render(<TimeField {...range} defaultValue="09:00/09:45" onValueChange={onValueChange} />)
  await input(/Başlangıç/).fill("21")
  await userEvent.keyboard("{Enter}")
  expect(onValueChange).toHaveBeenLastCalledWith("21:00/21:45")
  await input(/Bitiş/).fill("0")
  await userEvent.keyboard("{Enter}")
  expect(onValueChange).toHaveBeenLastCalledWith("21:00/24:00")
})
test.each([false, true])("it is pulled as a whole, and at its end, rtl=%s", async (isRtl) => {
  const onValueChange = vi.fn()
  await render(
    <DirectionProvider direction={isRtl ? "rtl" : "ltr"}>
      <div dir={isRtl ? "rtl" : "ltr"}>
        <TimeField {...range} defaultValue="09:00/11:00" onValueChange={onValueChange} />
      </div>
    </DirectionProvider>,
  )
  await settle()
  await pull(10, 14, isRtl)
  expect(onValueChange).toHaveBeenLastCalledWith("13:00/15:00")
  await settle()
  await pull(15, 17, isRtl)
  expect(onValueChange).toHaveBeenLastCalledWith("13:00/17:00")
})
test("it holds on to the end of what is busy, and a clash is said", async () => {
  await render(<TimeField {...range} {...busy} defaultValue="14:00/15:00" />)
  await expect.element(page.getByText("Boş, 60")).toBeInTheDocument()
  await settle()
  await pull(14.5, 12.65)
  await expect.element(input(/Başlangıç/)).toHaveValue("12.00")
  await expect.element(page.getByText("Boş, 60")).toBeInTheDocument()
  await settle()
  await pull(12.5, 11.4)
  await expect.element(page.getByText("Dolu: Fiyatlar, 10.00 – 12.00")).toBeInTheDocument()
  expect(document.querySelectorAll("[data-over]")).toHaveLength(1)
})
test("a form sends it, a reset brings the first value back, and nothing changes while disabled", async () => {
  const sent = vi.fn()
  const Form = ({ disabled }: { disabled?: boolean }) => (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        sent(new FormData(event.currentTarget).get("time"))
      }}
    >
      <Field name="time">
        <FieldLabel>Saat</FieldLabel>
        <TimeField locale="tr-TR" defaultValue="09:00" disabled={disabled} />
      </Field>
      <button type="submit">Gönder</button>
      <button type="reset">Sıfırla</button>
    </form>
  )
  const screen = await render(<Form />)
  await input("Saat").fill("10")
  await userEvent.keyboard("{Enter}")
  await page.getByRole("button", { name: "Gönder" }).click()
  expect(sent).toHaveBeenLastCalledWith("10:00")
  await page.getByRole("button", { name: "Sıfırla" }).click()
  await expect.element(input("Saat")).toHaveValue("09.00")
  await screen.rerender(<Form disabled />)
  await pull(9, 15)
  await expect.element(input("Saat")).toBeDisabled()
  await page.getByRole("button", { name: "Gönder" }).click()
  expect(sent).toHaveBeenLastCalledWith(null)
})
test("nothing moves when the hour gets another digit", async () => {
  await render(<TimeField locale="en-GB" aria-label="Time" defaultValue="09:00" />)
  const { width, left } = track().getBoundingClientRect()
  await input("Time").fill("22:00")
  await userEvent.keyboard("{Enter}")
  await settle()
  expect(track().getBoundingClientRect()).toMatchObject({ width, left })
})
test.each(["light", "dark"])("accessible in %s theme", async (theme) => {
  setTheme(theme)
  const { container } = await render(
    <main className="flex flex-col gap-4 bg-background p-4">
      <TimeField {...range} {...busy} defaultValue="11:00/13:00" />
      <Field>
        <FieldLabel>Saat</FieldLabel>
        <TimeField locale="tr-TR" defaultValue="09:00" />
      </Field>
      <Field>
        <FieldLabel>Aralık</FieldLabel>
        <TimeField range locale="tr-TR" startLabel="Başlangıç" endLabel="Bitiş" />
      </Field>
    </main>,
  )
  await settle()
  await expectNoAxeViolations(container)
})
