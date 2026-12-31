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
test("starts as tall as its rows, with room for all of them", async () => {
  const screen = await render(example({ rows: 8 }))
  const textarea = screen.getByRole("textbox").element() as HTMLTextAreaElement
  const empty = textarea.clientHeight
  await screen.getByRole("textbox").fill(Array(8).fill("line").join("\n"))
  expect(Math.abs(textarea.clientHeight - empty)).toBeLessThanOrEqual(1)
  expect(textarea.scrollHeight).toBeLessThanOrEqual(textarea.clientHeight)
})
test("is as tall as the spacing of the brand says", async () => {
  const screen = await render(<div style={{ "--spacing": "0.3rem" } as React.CSSProperties}>{example({})}</div>)
  expect((screen.getByRole("textbox").element() as HTMLElement).offsetHeight).toBeCloseTo(16 * 0.3 * 16, 0)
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
