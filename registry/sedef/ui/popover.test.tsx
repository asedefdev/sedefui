import { afterEach, expect, test } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Button } from "./button"
import { Field, FieldLabel } from "./field"
import { Input } from "./input"
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "./popover"

const example = (
  <Popover>
    <PopoverTrigger render={<Button variant="outline" />}>Filter</PopoverTrigger>
    <PopoverContent>
      <PopoverHeader>
        <PopoverTitle>Filter members</PopoverTitle>
        <PopoverDescription>By name.</PopoverDescription>
      </PopoverHeader>
      <Field>
        <FieldLabel>Name</FieldLabel>
        <Input />
      </Field>
    </PopoverContent>
  </Popover>
)
const open = async () => {
  const screen = await render(example)
  await screen.getByRole("button", { name: "Filter" }).click()
  await expect.element(page.getByRole("dialog", { name: "Filter members" })).toBeVisible()
  await settle()
  return screen
}
afterEach(() => page.viewport(1024, 768))

test("is named by its title and described by its description", async () => {
  await open()
  await expect.element(page.getByRole("dialog", { name: "Filter members" })).toHaveAccessibleDescription("By name.")
})
test("Escape closes it and returns focus to the trigger", async () => {
  const screen = await open()
  await expect.poll(() => page.getByRole("dialog").element().contains(document.activeElement)).toBe(true)
  await userEvent.keyboard("{Escape}")
  await expect.element(page.getByRole("dialog")).not.toBeInTheDocument()
  await expect.poll(() => document.activeElement).toBe(screen.getByRole("button", { name: "Filter" }).element())
})
test("stays inside a small screen", async () => {
  await page.viewport(320, 480)
  await open()
  const box = page.getByRole("dialog").element().getBoundingClientRect()
  expect(box.left).toBeGreaterThanOrEqual(0)
  expect(box.right).toBeLessThanOrEqual(320)
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  await open()
  await expectNoAxeViolations(document.body)
})
