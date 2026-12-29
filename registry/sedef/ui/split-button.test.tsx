import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { settle } from "@/registry/test/animations"
import { setTheme } from "@/registry/test/theme"
import { SplitButton, type SplitButtonProps } from "./split-button"

const options = [
  { value: "plain", label: "Approve", note: "Paid on Thursday" },
  { value: "pay", label: "Approve and pay today", note: "Leaves the account today" },
  { value: "bank", label: "Send to the bank", disabled: true },
]
const run = vi.fn()
function Approve(props: Partial<SplitButtonProps>) {
  const [way, setWay] = React.useState("plain")
  return (
    <main>
      <SplitButton
        options={options}
        value={way}
        onValueChange={setWay}
        onAction={run}
        menuLabel="Other ways"
        {...props}
      />
    </main>
  )
}
const main = (name = "Approve") => page.getByRole("button", { name, exact: true })
const arrow = () => page.getByRole("button", { name: "Other ways" })

test("the button does it the way it says", async () => {
  run.mockClear()
  await render(<Approve />)
  await main().click()
  expect(run.mock.calls).toEqual([["plain"]])
})
test("the menu changes what the button says and starts nothing, and the width stays", async () => {
  run.mockClear()
  await render(<Approve />)
  const { width } = main().element().getBoundingClientRect()
  await arrow().click()
  await page.getByRole("menuitemradio", { name: /Approve and pay/ }).click()
  await expect.element(main("Approve and pay today")).toBeVisible()
  expect(run).not.toHaveBeenCalled()
  expect(main("Approve and pay today").element().getBoundingClientRect().width).toBe(width)
  await expect.element(page.getByRole("menu")).not.toBeInTheDocument()
  await main("Approve and pay today").click()
  expect(run.mock.calls).toEqual([["pay"]])
})
test("the whole of it works with the keyboard", async () => {
  await render(<Approve />)
  ;(main().element() as HTMLElement).focus()
  await userEvent.keyboard("{Tab}{ArrowDown}")
  await expect.element(page.getByRole("menu")).toBeVisible()
  await expect.poll(() => document.activeElement?.textContent).toContain("Paid on Thursday")
  await userEvent.keyboard("{ArrowDown}{Enter}")
  await expect.element(main("Approve and pay today")).toBeVisible()
  await expect.poll(() => document.activeElement).toBe(arrow().element())
})
test("a way that is not possible cannot be chosen", async () => {
  await render(<Approve />)
  await arrow().click()
  await expect
    .element(page.getByRole("menuitemradio", { name: "Send to the bank" }))
    .toHaveAttribute("aria-disabled", "true")
})
test("while it runs, neither half can be pressed", async () => {
  run.mockClear()
  await render(<Approve pending />)
  await expect.element(main()).toHaveAttribute("aria-busy", "true")
  await expect.element(arrow()).toBeDisabled()
  ;(main().element() as HTMLElement).click()
  expect(run).not.toHaveBeenCalled()
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  await render(<Approve />)
  await arrow().click()
  await expect.element(page.getByRole("menu")).toBeVisible()
  await settle()
  await expectNoAxeViolations(document.body)
})
