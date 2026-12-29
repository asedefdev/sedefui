import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"

import { digitsMask, ibanMask, turkishMobileMask } from "../lib/masks"
import { MaskedInput, type MaskedInputLabels } from "./masked-input"

const labels: MaskedInputLabels = {
  left: (many) => `${many} left`,
  missing: (many) => `${many} are missing`,
  wrong: "A digit is wrong",
  right: "The check digits are right",
}
const same = { labels, locale: "en" }
const field = () => page.getByRole("textbox")

test("what is typed falls into its places, and the value has no marks", async () => {
  const change = vi.fn()
  await render(<MaskedInput {...same} label="Period" mask={digitsMask("00/0000")} onValueChange={change} />)
  await userEvent.click(field())
  await userEvent.keyboard("12x2026 9")
  await expect.element(field()).toHaveValue("12/2026")
  expect(change).toHaveBeenLastCalledWith("122026")
})

test("the caret stays where somebody corrects a digit", async () => {
  await render(<MaskedInput {...same} label="Period" mask={digitsMask("00/0000")} defaultValue="122026" />)
  await userEvent.click(field())
  const input = field().element() as HTMLInputElement
  input.setSelectionRange(4, 4)
  await userEvent.keyboard("{Backspace}1")
  await expect.element(field()).toHaveValue("12/1026")
  expect(input.selectionStart).toBe(4)
})

test("an IBAN is pasted in any form, and its check digits are looked at", async () => {
  const change = vi.fn()
  await render(<MaskedInput {...same} label="IBAN" mask={ibanMask("TR")} onValueChange={change} />)
  await field().fill("IBAN: de89-3704 0044.0532 0130 00")
  await expect.element(field()).toHaveValue("DE89 3704 0044 0532 0130 00")
  expect(change).toHaveBeenLastCalledWith("DE89370400440532013000")
  await expect.element(page.getByText("Germany. The check digits are right")).toBeVisible()
})

test("says nothing is wrong while somebody types, and says it once they leave", async () => {
  await render(<MaskedInput {...same} label="Mobile" mask={turkishMobileMask} help="For the code" />)
  await userEvent.click(field())
  await userEvent.keyboard("532")
  expect(document.body.textContent).not.toContain("are missing")
  await userEvent.tab()
  await expect.element(page.getByText("7 are missing")).toBeVisible()
  await expect.element(field()).toHaveAttribute("aria-invalid", "true")
})

test("two digits that are swapped are found", async () => {
  await render(<MaskedInput {...same} label="IBAN" mask={ibanMask("TR")} defaultValue="TR330006100519786457841362" />)
  await expect.element(page.getByText("A digit is wrong")).toBeVisible()
})

test("a form gets the number without its marks", async () => {
  await render(
    <form>
      <MaskedInput {...same} name="period" label="Period" mask={digitsMask("00/0000")} defaultValue="122026" />
    </form>,
  )
  expect([...new FormData(document.querySelector("form")!)]).toEqual([["period", "122026"]])
})

test.each(["light", "dark"] as const)("is accessible in %s, also from right to left", async (theme) => {
  setTheme(theme)
  await render(
    <div dir="rtl" className="grid gap-4 bg-background p-4 text-foreground">
      <MaskedInput {...same} label="IBAN" mask={ibanMask("TR")} help="Paste it" />
      <MaskedInput {...same} label="Closed" mask={ibanMask("TR")} defaultValue="TR33" error="It was closed" />
    </div>,
  )
  expect(getComputedStyle(field().first().element()).direction).toBe("ltr")
  await settle()
  await expectNoAxeViolations(document.body)
})
