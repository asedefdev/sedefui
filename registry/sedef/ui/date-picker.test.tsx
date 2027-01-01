import * as React from "react"
import { DirectionProvider } from "@base-ui/react/direction-provider"
import { enUS, tr } from "react-day-picker/locale"
import { afterEach, expect, test, vi } from "vitest"
import { cdp, page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Button } from "./button"
import { Calendar, DatePicker, type DatePickerProps } from "./date-picker"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "./dialog"
import { Field, FieldError, FieldLabel } from "./field"

function Example({ invalid = false, ...props }: Partial<DatePickerProps> & { invalid?: boolean }) {
  return (
    <form>
      <Field name="publishDate" invalid={invalid}>
        <FieldLabel>Yayın tarihi</FieldLabel>
        <DatePicker locale={tr} placeholder="Tarih seçin" {...props} />
        <FieldError match={invalid}>Bir tarih seçin.</FieldError>
      </Field>
    </form>
  )
}
const trigger = () => page.getByRole("button", { name: /^Yayın tarihi/ })
const grid = () => page.getByRole("grid")
const focused = () => document.activeElement?.closest("[data-day]")?.getAttribute("data-day")
const open = async () => {
  await trigger().click()
  await expect.element(grid()).toBeVisible()
  await settle()
}
const devtools = () => cdp() as unknown as { send(method: string, params: object): Promise<unknown> }
const submitted = () => new FormData(document.querySelector("form")!).getAll("publishDate")
afterEach(() => {
  document.documentElement.dir = ""
})

test("shows the chosen day in the locale's own format, as part of its name", async () => {
  await render(<Example defaultValue="2026-12-25" />)
  await expect.element(trigger()).toHaveTextContent("25 Aralık 2026")
  await expect.element(trigger()).toHaveAccessibleName("Yayın tarihi 25 Aralık 2026")
})
test("keeps its value in the name when it is named by aria-label", async () => {
  await render(<DatePicker aria-label="Start" locale={enUS} placeholder="Pick a date" />)
  await expect.element(page.getByRole("button")).toHaveAccessibleName("Start Pick a date")
})
test("arrow keys move by day, PageDown by month, Enter picks and closes", async () => {
  const change = vi.fn()
  await render(<Example defaultValue="2026-12-25" onValueChange={change} />)
  await open()
  await expect.poll(focused).toBe("2026-12-25")
  await userEvent.keyboard("{ArrowRight}")
  await expect.poll(focused).toBe("2026-12-26")
  await userEvent.keyboard("{PageDown}")
  await expect.poll(focused).toBe("2027-01-26")
  await userEvent.keyboard("{Enter}")
  await expect.element(grid()).not.toBeInTheDocument()
  expect(change.mock.calls).toEqual([["2027-01-26"]])
  await expect.poll(() => document.activeElement).toBe(trigger().element())
})
test.each([
  ["tr", tr, "Pazartesi"],
  ["en-US", enUS, "Sunday"],
] as const)("in %s, weeks start on %s", async (_, locale, day) => {
  await render(<Example locale={locale} defaultValue="2026-12-25" />)
  await open()
  expect(document.querySelector("[role=grid] th")!.getAttribute("aria-label")).toBe(day)
})
test("no English text remains with the tr locale", async () => {
  await render(<Example defaultValue="2026-12-25" />)
  await open()
  const texts = [...document.querySelectorAll("[data-slot=date-picker-content] [aria-label]")].map((element) =>
    element.getAttribute("aria-label")!,
  )
  expect(texts.length).toBeGreaterThan(40)
  expect(
    texts.filter((text) => /\b(go|the|month|week|today|selected|navigation|monday|december)\b/i.test(text)),
  ).toEqual([])
})
test("days outside min and max cannot be picked", async () => {
  const change = vi.fn()
  await render(<Example defaultValue="2026-12-15" min="2026-12-10" max="2026-12-20" onValueChange={change} />)
  await open()
  const day = (date: string) => document.querySelector<HTMLButtonElement>(`[data-day="${date}"] button`)!
  expect(["2026-12-09", "2026-12-10", "2026-12-20", "2026-12-21"].map((date) => day(date).disabled)).toEqual([
    true,
    false,
    false,
    true,
  ])
  await expect.element(page.getByRole("button", { name: "Sonraki aya git" })).toHaveAttribute("aria-disabled", "true")
})
test("offers a year list when min and max are years apart", async () => {
  await render(<Example min="1930-01-01" max="2010-12-31" />)
  await open()
  await page.getByRole("combobox", { name: "Yılı seçin" }).selectOptions("1984")
  await expect.element(grid()).toHaveAccessibleName(/1984/)
})
test("submits YYYY-MM-DD under its name", async () => {
  await render(<Example />)
  expect(submitted()).toEqual([""])
  await open()
  await page.getByRole("button", { name: /^Bugün/ }).click()
  await expect.poll(() => submitted()[0]).toMatch(/^\d{4}-\d\d-\d\d$/)
})
test("offers the days people mean most often, but none that cannot be picked", async () => {
  const change = vi.fn()
  await render(
    <Example
      min="2027-01-10"
      onValueChange={change}
      shortcuts={[
        { label: "Dün", value: "2027-01-09" },
        { label: "Ay sonu", value: "2027-01-29" },
      ]}
    />,
  )
  await open()
  await expect.element(page.getByRole("button", { name: /Dün/ })).not.toBeInTheDocument()
  await page.getByRole("button", { name: "Ay sonu 29 Oca" }).click()
  expect(change.mock.calls).toEqual([["2027-01-29"]])
  await expect.element(trigger()).toHaveTextContent("29 Ocak 2027")
})
test("clears the value only when a clear button is asked for", async () => {
  const change = vi.fn()
  const screen = await render(<Example defaultValue="2026-12-25" onValueChange={change} />)
  await open()
  await page.getByRole("button", { name: /25 Aralık 2026.*seçili/ }).click()
  expect(submitted()).toEqual(["2026-12-25"])
  await screen.rerender(<Example clearLabel="Temizle" onValueChange={change} />)
  await open()
  await page.getByRole("button", { name: "Temizle" }).click()
  await expect.element(trigger()).toHaveTextContent("Tarih seçin")
  expect(change.mock.lastCall).toEqual([undefined])
})
test.each(["2026-02-30", "25.12.2026", ""])("treats %j as no date", async (value) => {
  await render(<Example value={value} />)
  await expect.element(trigger()).toHaveTextContent("Tarih seçin")
})
test("a controlled value stays until its owner changes it", async () => {
  await render(<Example value="2026-12-25" />)
  await open()
  await page.getByRole("button", { name: /^24 Aralık/ }).click()
  await expect.element(trigger()).toHaveTextContent("25 Aralık 2026")
})
test("Escape inside a Dialog closes only the calendar", async () => {
  await render(
    <Dialog>
      <DialogTrigger render={<Button />}>Open</DialogTrigger>
      <DialogContent>
        <DialogTitle>Plan</DialogTitle>
        <Example />
      </DialogContent>
    </Dialog>,
  )
  await page.getByRole("button", { name: "Open" }).click()
  await settle()
  await open()
  await userEvent.keyboard("{Escape}")
  await expect.element(grid()).not.toBeInTheDocument()
  await expect.element(page.getByRole("dialog", { name: "Plan" })).toBeVisible()
})
test.each([
  ["Pacific/Pago_Pago", 660],
  ["Pacific/Kiritimati", -840],
  ["America/Sao_Paulo", 180],
])("keeps the picked day in %s", async (timezoneId, offset) => {
  const change = vi.fn()
  await devtools().send("Emulation.setTimezoneOverride", { timezoneId })
  try {
    expect(new Date(2026, 11, 25).getTimezoneOffset()).toBe(offset)
    await render(<Example defaultValue="2018-11-04" onValueChange={change} />)
    await expect.element(trigger()).toHaveTextContent("4 Kasım 2018")
    await open()
    await page.getByRole("button", { name: /^5 Kasım/ }).click()
    expect(change.mock.calls).toEqual([["2018-11-05"]])
  } finally {
    await devtools().send("Emulation.setTimezoneOverride", { timezoneId: "" })
  }
})
test("in right-to-left, the left arrow goes to the next day", async () => {
  document.documentElement.dir = "rtl"
  await render(
    <DirectionProvider direction="rtl">
      <Example defaultValue="2026-12-15" />
    </DirectionProvider>,
  )
  await open()
  await expect.poll(focused).toBe("2026-12-15")
  await userEvent.keyboard("{ArrowLeft}")
  await expect.poll(focused).toBe("2026-12-16")
})
test("is marked invalid and described by the error of its Field", async () => {
  await render(<Example invalid />)
  await expect.element(trigger()).toHaveAttribute("aria-invalid", "true")
  await expect.element(trigger()).toHaveAccessibleDescription("Bir tarih seçin.")
})
test("fits a small screen", async () => {
  await page.viewport(320, 640)
  await render(<Example defaultValue="2026-12-25" clearLabel="Temizle" />)
  await open()
  const box = document.querySelector("[data-slot=date-picker-content]")!
  const { left, right, top, bottom } = box.getBoundingClientRect()
  expect(left >= 0 && right <= 320 && top >= 0 && bottom <= 640 && box.scrollWidth <= box.clientWidth).toBe(true)
  await page.viewport(1024, 768)
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  await render(<Example defaultValue="2026-12-25" min="2026-12-03" />)
  await open()
  await expectNoAxeViolations(document.body)
})

test("shows and submits nothing once its owner has cleared it", async () => {
  function Owner() {
    const [day, setDay] = React.useState<string | undefined>("2026-12-10")
    return (
      <>
        <Example value={day} onValueChange={setDay} clearLabel="Temizle" />
        <Button onClick={() => setDay(undefined)}>Sıfırla</Button>
      </>
    )
  }
  await render(<Owner />)
  for (const day of ["15", "16"]) {
    await open()
    await page.getByRole("button", { name: new RegExp(`^${day} Aralık`) }).click()
    await expect.element(trigger()).toHaveTextContent(`${day} Aralık 2026`)
  }
  await open()
  await page.getByRole("button", { name: "Temizle" }).click()
  await expect.element(trigger()).toHaveTextContent("Tarih seçin")
  expect(submitted()).toEqual([""])
  // While it closes, the calendar still shows the month of the last day. Today may lie in another one.
  await expect.element(grid()).not.toBeInTheDocument()
  await open()
  await page.getByRole("button", { name: /^Bugün/ }).click()
  await page.getByRole("button", { name: "Sıfırla" }).click()
  await expect.element(trigger()).toHaveTextContent("Tarih seçin")
})
test("goes back to its default when the form is reset", async () => {
  await render(<Example defaultValue="2026-12-25" />)
  await open()
  await page.getByRole("button", { name: /^24 Aralık/ }).click()
  await expect.poll(submitted).toEqual(["2026-12-24"])
  document.querySelector("form")!.reset()
  await expect.poll(submitted).toEqual(["2026-12-25"])
})
test("offers a year list for birthdays, where only max is given", async () => {
  await render(<Example max="2010-12-31" />)
  await open()
  await page.getByRole("combobox", { name: "Yılı seçin" }).selectOptions("1984")
  await expect.element(grid()).toHaveAccessibleName(/1984/)
})

test("names each day with the number it shows, so that voice control finds it", async () => {
  await render(<Calendar mode="single" locale={enUS} defaultMonth={new Date(2027, 0)} today={new Date(2027, 0, 8)} />)
  const names = [...document.querySelectorAll("[role=grid] button")].map(
    (button) => [button.textContent!, button.getAttribute("aria-label")!] as const,
  )
  expect(names.length).toBeGreaterThan(30)
  for (const [shown, name] of names) expect(name).toMatch(new RegExp(`\\b${shown}\\b`))
  await expect.element(page.getByRole("button", { name: "Thursday, January 14, 2027" })).toBeVisible()
})
