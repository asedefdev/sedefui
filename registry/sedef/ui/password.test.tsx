import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"

import { Password } from "./password"

const labels = {
  show: "Show the password",
  hide: "Cover the password",
  capsLock: "Caps Lock is on",
  needs: "It needs",
  missing: (many: number) => `${many} still missing`,
  met: "Nothing is missing",
  ruleMet: "met",
  ruleMissing: "missing",
}
const rules = [
  { name: "12 characters", isMet: (text: string) => text.length >= 12 },
  { name: "A digit", isMet: (text: string) => /\d/.test(text) },
]
const field = () => page.getByLabelText("New password")

test("says the rules before anything is typed, and ticks each as it is met", async () => {
  const change = vi.fn()
  await render(<Password label="New password" rules={rules} labels={labels} onValueChange={change} />)
  await expect.element(page.getByText("It needs")).toBeVisible()
  await userEvent.click(field())
  await userEvent.keyboard("blue7")
  expect(change).toHaveBeenLastCalledWith("blue7")
  await expect.element(page.getByText("1 still missing")).toBeVisible()
  const items = () =>
    page
      .getByRole("listitem")
      .elements()
      .map((one) => one.textContent)
  expect(items()).toEqual(["12 characters, missing", "A digit, met"])
  await userEvent.keyboard("-door-green")
  await expect.element(page.getByText("Nothing is missing")).toBeVisible()
  await expect.element(field()).toHaveAccessibleDescription(/Nothing is missing/)
})

test("is shown on a press, and covers itself when it is left", async () => {
  await render(
    <div>
      <Password label="New password" labels={labels} defaultValue="blue" />
      <button>Elsewhere</button>
    </div>,
  )
  await expect.element(field()).toHaveAttribute("type", "password")
  await userEvent.click(field())
  await userEvent.click(page.getByRole("button", { name: "Show the password" }))
  await expect.element(field()).toHaveAttribute("type", "text")
  await userEvent.click(page.getByRole("button", { name: "Elsewhere" }))
  await expect.element(field()).toHaveAttribute("type", "password")
})

test("says that Caps Lock is on, and stops when it is left", async () => {
  await render(<Password label="New password" labels={labels} />)
  await userEvent.click(field())
  field()
    .element()
    .dispatchEvent(new KeyboardEvent("keydown", { key: "A", modifierCapsLock: true, bubbles: true }))
  await expect.poll(() => page.getByRole("status").element().textContent).toContain("Caps Lock is on")
  await userEvent.tab()
  await userEvent.tab()
  await expect.poll(() => page.getByRole("status").element().textContent).toBe("")
})

test("a password manager knows what to do, and the form gets it", async () => {
  await render(
    <form>
      <Password label="New password" name="password" labels={labels} defaultValue="blue" autoComplete="new-password" />
    </form>,
  )
  await expect.element(field()).toHaveAttribute("autocomplete", "new-password")
  expect([...new FormData(document.querySelector("form")!)]).toEqual([["password", "blue"]])
})

test("says what was wrong", async () => {
  await render(<Password label="New password" labels={labels} error="That is not the password" />)
  await expect.element(field()).toHaveAttribute("aria-invalid", "true")
  await expect.element(field()).toHaveAccessibleDescription(/That is not the password/)
})

test.each(["light", "dark"] as const)("is accessible in %s, also from right to left", async (theme) => {
  setTheme(theme)
  await render(
    <div dir="rtl" className="grid gap-4 bg-background p-4 text-foreground">
      <Password label="New password" rules={rules} labels={labels} defaultValue="blue7" />
      <Password label="Old" labels={labels} error="That is not the password" aside={<a href="#f">Forgot it?</a>} />
    </div>,
  )
  await settle()
  await expectNoAxeViolations(document.body)
})
