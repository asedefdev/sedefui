import { expect, test } from "vitest"
import { render } from "vitest-browser-react"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Field, FieldError, FieldLabel } from "./field"
import { Textarea } from "./textarea"

const example = (props?: React.ComponentProps<typeof Textarea>) => (
  <Field>
    <FieldLabel>Note</FieldLabel>
    <Textarea {...props} />
  </Field>
)

test("is a multi-line text box named by its label", async () => {
  const screen = await render(example())
  const textarea = screen.getByRole("textbox", { name: "Note" })
  expect(textarea.element().tagName).toBe("TEXTAREA")
})
test("grows with its content up to a limit and then scrolls", async () => {
  const screen = await render(example())
  const textarea = screen.getByRole("textbox").element() as HTMLTextAreaElement
  const empty = textarea.clientHeight
  await screen.getByRole("textbox").fill("line\n".repeat(6))
  expect(textarea.clientHeight).toBeGreaterThan(empty)
  await screen.getByRole("textbox").fill("line\n".repeat(80))
  expect(textarea.clientHeight).toBeLessThanOrEqual(320)
  expect(textarea.scrollHeight).toBeGreaterThan(textarea.clientHeight)
})
test("is marked invalid and described by the error of its Field", async () => {
  const screen = await render(
    <Field invalid>
      <FieldLabel>Note</FieldLabel>
      <Textarea />
      <FieldError match>Write a note.</FieldError>
    </Field>,
  )
  await expect.element(screen.getByRole("textbox")).toHaveAttribute("aria-invalid", "true")
  await expect.element(screen.getByRole("textbox")).toHaveAccessibleDescription("Write a note.")
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  const screen = await render(example({ placeholder: "Optional" }))
  await expectNoAxeViolations(screen.container)
})
