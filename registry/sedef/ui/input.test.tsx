import { expect, test } from "vitest"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { Input } from "./input"

test("accepts typed text and native attributes", async () => {
  const screen = await render(<Input aria-label="Email" type="email" name="email" />)
  const input = screen.getByRole("textbox", { name: "Email" })
  await input.fill("ayse@example.com")
  await expect.element(input).toHaveValue("ayse@example.com")
  await expect.element(input).toHaveAttribute("name", "email")
})
test("shares its height with Button in every density", async () => {
  const screen = await render(<Input aria-label="Email" />)
  const height = () => screen.getByRole("textbox").element().getBoundingClientRect().height
  expect(height()).toBe(36)
  for (const [density, size] of [
    ["compact", 28],
    ["comfortable", 44],
  ] as const) {
    document.documentElement.dataset.density = density
    await expect.poll(height).toBe(size)
  }
})
test("it is a bed at rest, and a plate that rises while somebody writes, without a line around it", async () => {
  const screen = await render(
    <div>
      <Input aria-label="Email" />
      <Input aria-label="Wrong" aria-invalid />
    </div>,
  )
  const style = (name: string) => getComputedStyle(screen.getByRole("textbox", { name }).element())
  expect([style("Email").boxShadow, style("Email").backgroundSize]).toEqual(["none", "0% 100%"])
  expect(style("Wrong").backgroundColor).toBe(style("Email").backgroundColor)
  await screen.getByRole("textbox", { name: "Email" }).click()
  await settle()
  expect(style("Email").boxShadow).not.toBe("none")
  expect(style("Email").backgroundSize).toBe("calc(100% + 128px) 100%")
  expect(style("Email").borderColor).toBe("rgba(0, 0, 0, 0)")
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  document.documentElement.classList.toggle("dark", theme === "dark")
  const screen = await render(
    <div>
      <Input aria-label="Email" placeholder="name@example.com" />
      <Input aria-label="Locked" disabled />
    </div>,
  )
  await expectNoAxeViolations(screen.container)
})
