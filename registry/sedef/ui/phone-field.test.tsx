import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"

import { PhoneField, type PhoneFieldLabels } from "./phone-field"

const labels: PhoneFieldLabels = {
  country: (name) => `Country, ${name}`,
  search: "Country or code",
  none: "No country has this name",
  wrong: (country, least, most) =>
    `Numbers in ${country} have ${least === most ? least : `${least} to ${most}`} digits`,
  unknown: "No country has this code",
}
const same = { label: "Phone", home: "DE", locale: "en", labels }
const field = () => page.getByRole("textbox")
const country = (name: string) => page.getByRole("combobox", { name, exact: true })
const paste = (text: string) => {
  const data = new DataTransfer()
  data.setData("text", text)
  field()
    .element()
    .dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }))
}

test("is written as people there write it, and the app gets it with its code", async () => {
  const change = vi.fn()
  await render(<PhoneField {...same} home="FR" onValueChange={change} />)
  await userEvent.click(field())
  await userEvent.keyboard("0612345678")
  await expect.element(field()).toHaveValue("6 12 34 56 78")
  expect(change).toHaveBeenLastCalledWith("+33612345678")
  await expect.element(field()).toHaveAccessibleDescription("France")
})

test("a typed code finds its country and leaves the number", async () => {
  const change = vi.fn()
  await render(<PhoneField {...same} onValueChange={change} />)
  await userEvent.click(field())
  await userEvent.keyboard("+4")
  await expect.element(field()).toHaveValue("+4")
  await userEvent.keyboard("4")
  await expect.element(field()).toHaveValue("")
  await expect.element(country("Country, United Kingdom, +44")).toBeVisible()
  await userEvent.keyboard("7700900123")
  await expect.element(field()).toHaveValue("7700 900123")
  expect(change).toHaveBeenLastCalledWith("+447700900123")
})

test("a pasted number takes the place of the old one, in any form", async () => {
  const change = vi.fn()
  await render(<PhoneField {...same} defaultValue="+49301234567" onValueChange={change} />)
  await expect.element(field()).toHaveValue("30 1234567")
  paste("Call 0048 (0) 512 345 678, ext. 4")
  await expect.element(field()).toHaveValue("512 345 678")
  expect(change).toHaveBeenLastCalledWith("+48512345678")
  await expect.element(country("Country, Poland, +48")).toBeVisible()
})

test("the caret stays behind the same digit", async () => {
  await render(<PhoneField {...same} home="ES" defaultValue="+34612345678" />)
  const input = field().element() as HTMLInputElement
  input.focus()
  input.setSelectionRange(4, 4)
  await userEvent.keyboard("{Backspace}{Backspace}")
  await expect.element(field()).toHaveValue("613 45 67 8")
  expect(input.selectionStart).toBe(2)
})

test("a country is found in the list by its code or its name, and the digits stay", async () => {
  const change = vi.fn()
  await render(<PhoneField {...same} defaultValue="+49301234567" onValueChange={change} />)
  await country("Country, Germany, +49").click()
  // The keys go to the search of the list, which gets the focus once the list is open.
  await expect.element(page.getByPlaceholder(same.labels.search)).toHaveFocus()
  await userEvent.keyboard("+43")
  // The first one that fits is marked once the list has been searched.
  await expect.element(page.getByRole("option", { name: /Austria/ })).toHaveAttribute("data-highlighted")
  await userEvent.keyboard("{Enter}")
  expect(change).toHaveBeenLastCalledWith("+43301234567")
  await expect.element(field()).toHaveFocus()
  await country("Country, Austria, +43").click()
  await expect.element(page.getByPlaceholder(same.labels.search)).toHaveFocus()
  await userEvent.keyboard("turkiye")
  await expect.element(page.getByRole("option", { name: /Türkiye|Turkey/ })).toHaveAttribute("data-highlighted")
  await userEvent.keyboard("{Enter}")
  expect(change).toHaveBeenLastCalledWith("+90301234567")
})

test("says what is wrong only once somebody leaves", async () => {
  await render(<PhoneField {...same} home="PL" help="For the driver" />)
  await userEvent.click(field())
  await userEvent.keyboard("512")
  expect(document.querySelector("[data-slot=field-error]")).toBeNull()
  await userEvent.tab()
  await expect.element(page.getByText("Numbers in Poland have 9 digits")).toBeVisible()
  await userEvent.tripleClick(field())
  await userEvent.keyboard("+999{Tab}")
  await expect.element(page.getByText("No country has this code")).toBeVisible()
})

test("a form gets the number with its code, and nothing of the list", async () => {
  await render(
    <form>
      <PhoneField {...same} name="phone" defaultValue="+90 532 123 45 67" />
    </form>,
  )
  expect([...new FormData(document.querySelector("form")!)]).toEqual([["phone", "+905321234567"]])
})

test("an owner sets another number, and its country follows", async () => {
  function Own() {
    const [value, setValue] = React.useState("+33612345678")
    return (
      <>
        <PhoneField {...same} value={value} onValueChange={setValue} />
        <button onClick={() => setValue("+31612345678")}>Other</button>
      </>
    )
  }
  await render(<Own />)
  await page.getByRole("button", { name: "Other" }).click()
  await expect.element(field()).toHaveValue("6 12345678")
  await expect.element(country("Country, Netherlands, +31")).toBeVisible()
  await userEvent.clear(field())
  await expect.element(country("Country, Netherlands, +31")).toBeVisible()
})

test.each(["light", "dark"] as const)("is accessible in %s, also open", async (theme) => {
  setTheme(theme)
  await render(
    <main className="grid gap-4 bg-background p-4 text-foreground">
      <PhoneField {...same} help="For the driver" />
      <PhoneField {...same} label="Other" defaultValue="+905321234567" error="It belongs to another supplier" />
    </main>,
  )
  await settle()
  await expectNoAxeViolations(document.body)
  await country("Country, Germany, +49").click()
  await expect.element(page.getByRole("listbox")).toBeVisible()
  await settle()
  await expectNoAxeViolations(document.body)
})
