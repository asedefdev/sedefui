import { expect, test } from "vitest"
import { userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Field, FieldError, FieldItem, FieldLabel, FieldLegend, FieldSet } from "./field"
import { RadioGroup, RadioGroupItem } from "./radio-group"

const example = (invalid = false) => (
  <form>
    <Field name="role" invalid={invalid}>
      <FieldSet render={<RadioGroup defaultValue="viewer" />}>
        <FieldLegend>Role</FieldLegend>
        {["viewer", "editor", "owner"].map((role) => (
          <FieldItem key={role}>
            <RadioGroupItem value={role} />
            <FieldLabel>{role}</FieldLabel>
          </FieldItem>
        ))}
      </FieldSet>
      <FieldError match={invalid}>Choose a role.</FieldError>
    </Field>
  </form>
)

test("is named by its legend, and each choice by its label", async () => {
  const screen = await render(example())
  await expect.element(screen.getByRole("radiogroup", { name: "Role" })).toBeVisible()
  await expect.element(screen.getByRole("radio", { name: "viewer" })).toBeChecked()
})
test("clicking a label picks it and submits the value", async () => {
  const screen = await render(example())
  await screen.getByText("editor").click()
  await expect.element(screen.getByRole("radio", { name: "editor" })).toBeChecked()
  expect(new FormData(screen.container.querySelector("form")!).getAll("role")).toEqual(["editor"])
})
test("arrow keys move between the choices and wrap around", async () => {
  const screen = await render(example())
  ;(screen.getByRole("radio", { name: "viewer" }).element() as HTMLElement).focus()
  await userEvent.keyboard("{ArrowDown}")
  await expect.element(screen.getByRole("radio", { name: "editor" })).toBeChecked()
  await userEvent.keyboard("{ArrowDown}{ArrowDown}")
  await expect.element(screen.getByRole("radio", { name: "viewer" })).toBeChecked()
})
test("is marked invalid and described by the error of its Field", async () => {
  const screen = await render(example(true))
  await expect.element(screen.getByRole("radiogroup")).toHaveAttribute("aria-invalid", "true")
  await expect.element(screen.getByRole("radiogroup")).toHaveAccessibleDescription("Choose a role.")
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  const screen = await render(example())
  await expectNoAxeViolations(screen.container)
})
