import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"

import { MoneyField } from "./money-field"

const labels = { currency: (name: string) => `Currency, ${name}`, empty: "In words" }
const same = { label: "Amount", labels, locale: "en", currency: "EUR" }
const field = () => page.getByRole("textbox")
const paste = (text: string) => {
  const data = new DataTransfer()
  data.setData("text", text)
  field()
    .element()
    .dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }))
}

test("puts marks between the thousands, and says the amount in words", async () => {
  const change = vi.fn()
  await render(<MoneyField {...same} onValueChange={change} />)
  await expect.element(page.getByText("In words")).toBeVisible()
  await userEvent.click(field())
  await userEvent.keyboard("12400")
  await expect.element(field()).toHaveValue("12,400")
  expect(change).toHaveBeenLastCalledWith(12400)
  await expect.element(field()).toHaveAccessibleDescription(/Twelve thousand four hundred euros/)
})

test("k makes thousands, and an empty field is null", async () => {
  const change = vi.fn()
  await render(<MoneyField {...same} onValueChange={change} />)
  await userEvent.click(field())
  await userEvent.keyboard("1.5k")
  await expect.element(field()).toHaveValue("1,500")
  expect(change).toHaveBeenLastCalledWith(1500)
  await userEvent.clear(field())
  expect(change).toHaveBeenLastCalledWith(null)
})

test("cents are typed one after the other, and are complete once the field is left", async () => {
  await render(<MoneyField {...same} />)
  await userEvent.click(field())
  await userEvent.keyboard("12.")
  await expect.element(field()).toHaveValue("12.")
  await userEvent.keyboard("5")
  await expect.element(field()).toHaveValue("12.5")
  await userEvent.tab()
  await expect.element(field()).toHaveValue("12.50")
})

test("in Turkish, a point from the keypad means cents, and both ways of writing are read right", async () => {
  const change = vi.fn()
  await render(<MoneyField {...same} locale="tr" currency="TRY" onValueChange={change} />)
  await userEvent.click(field())
  await userEvent.keyboard("7.25")
  await expect.element(field()).toHaveValue("7,25")
  await userEvent.clear(field())
  paste("12,500.50 TL")
  await expect.element(field()).toHaveValue("12.500,50")
  expect(change).toHaveBeenLastCalledWith(12500.5)
  await expect.element(page.getByText("On iki bin beş yüz Türk lirası elli kuruş")).toBeVisible()
})

test("a credit note goes below zero, typed and pasted, only where the app allows it", async () => {
  const change = vi.fn()
  const { rerender } = await render(<MoneyField {...same} negative onValueChange={change} />)
  await userEvent.click(field())
  await userEvent.keyboard("-1250.5")
  await expect.element(field()).toHaveValue("-1,250.5")
  expect(change).toHaveBeenLastCalledWith(-1250.5)
  await expect.element(page.getByText("Minus one thousand two hundred and fifty euros and fifty cents")).toBeVisible()
  // A minus behind the amount goes in front of it, and a second one takes it away. The caret stays at the end.
  await userEvent.keyboard("-")
  await expect.element(field()).toHaveValue("1,250.5")
  await userEvent.keyboard("-")
  await userEvent.keyboard("7")
  await expect.element(field()).toHaveValue("-1,250.57")
  await userEvent.clear(field())
  paste("(1.250,00)")
  await expect.element(field()).toHaveValue("-1,250.00")
  expect(change).toHaveBeenLastCalledWith(-1250)
  await userEvent.clear(field())
  paste("98,40-")
  expect(change).toHaveBeenLastCalledWith(-98.4)
  await rerender(<MoneyField {...same} key="plain" onValueChange={change} />)
  await userEvent.click(field())
  await userEvent.keyboard("12")
  change.mockClear()
  // Where it cannot be, a minus is not left out in silence: it stays, the field is marked, and the amount is still the one from before.
  paste("(1.250,00)")
  await userEvent.keyboard("{ControlOrMeta>}a{/ControlOrMeta}")
  paste("(1.250,00)")
  await expect.element(field()).toHaveValue("-1,250.00")
  await expect.element(field()).toHaveAttribute("aria-invalid", "true")
  await expect.poll(() => getComputedStyle(field().element()).color).not.toBe(getComputedStyle(document.body).color)
  expect(change).not.toHaveBeenCalled()
  await expect.element(page.getByText("Twelve euros")).toBeVisible()
  await userEvent.tab()
  await expect.element(field()).toHaveValue("-1,250.00")
  await userEvent.click(field())
  await userEvent.keyboard("{Home}{Delete}")
  await expect.element(field()).toHaveValue("1,250.00")
  await expect.element(field()).not.toHaveAttribute("aria-invalid", "true")
  expect(change).toHaveBeenLastCalledWith(1250)
})

test("what holds two numbers, or one that is too long, is not pasted as another amount", async () => {
  const change = vi.fn()
  await render(<MoneyField {...same} onValueChange={change} />)
  await userEvent.click(field())
  for (const text of ["2 x 1,250", "1000-1250", "12345678901234567"]) paste(text)
  await expect.element(field()).toHaveValue("")
  expect(change).not.toHaveBeenCalled()
  paste("Fr. 1'250.50")
  await expect.element(field()).toHaveValue("1,250.50")
})

test("a dinar is pasted with the point of the language, and stands in Arabic words", async () => {
  const change = vi.fn()
  const { rerender } = await render(<MoneyField {...same} currency="KWD" onValueChange={change} />)
  paste("1.250")
  expect(change).toHaveBeenLastCalledWith(1.25)
  await rerender(<MoneyField {...same} key="ar" currency="KWD" locale="ar" defaultValue={1.25} />)
  await expect.element(page.getByText("دينار كويتي واحد ومئتان وخمسون فلسًا")).toBeVisible()
})

test("another currency leaves the amount as it is", async () => {
  const change = vi.fn()
  function Pay() {
    const [currency, setCurrency] = React.useState("EUR")
    return (
      <MoneyField
        {...same}
        defaultValue={1200}
        currency={currency}
        currencies={["EUR", "TRY"]}
        onCurrencyChange={(next) => {
          change(next)
          setCurrency(next)
        }}
      />
    )
  }
  await render(<Pay />)
  await userEvent.click(page.getByRole("button", { name: "Currency, Euro, EUR" }))
  await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}")
  expect(change).toHaveBeenLastCalledWith("TRY")
  await expect.element(field()).toHaveValue("1,200")
  await expect.element(page.getByRole("button", { name: "Currency, Turkish Lira, TRY" })).toBeVisible()
})

test("a form gets the plain number, and a note does not move what is beneath", async () => {
  const form = (note?: string) => (
    <form>
      <MoneyField {...same} name="amount" defaultValue={1234.5} note={note} />
      <p data-testid="beneath">Beneath</p>
    </form>
  )
  const { rerender } = await render(form())
  expect(new FormData(document.querySelector("form")!).get("amount")).toBe("1234.5")
  const top = () => page.getByTestId("beneath").element().getBoundingClientRect().top
  const before = top()
  await rerender(form("Somebody else has to say yes"))
  expect(top()).toBe(before)
})

test.each(["light", "dark"] as const)("is accessible in %s", async (theme) => {
  setTheme(theme)
  await render(
    <div className="grid gap-4 bg-background p-4 text-foreground">
      <MoneyField {...same} currencies={["EUR", "TRY"]} onCurrencyChange={() => {}} note="Somebody else, too" />
      <MoneyField {...same} label="Back" defaultValue={52000} error="The invoice is only €48,210" />
    </div>,
  )
  await settle()
  await expectNoAxeViolations(document.body)
})
