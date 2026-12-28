import { expect, test } from "vitest"
import { userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Checkbox } from "./checkbox"
import { Field, FieldDescription, FieldError, FieldLabel } from "./field"

const example = (
  <form>
    <Field orientation="horizontal" name="terms">
      <Checkbox />
      <FieldLabel>Accept the terms</FieldLabel>
      <FieldDescription>You can read them later.</FieldDescription>
    </Field>
  </form>
)

test("clicking the label toggles it, and so does Space", async () => {
  const screen = await render(example)
  const checkbox = screen.getByRole("checkbox", { name: "Accept the terms" })
  await screen.getByText("Accept the terms").click()
  await expect.element(checkbox).toBeChecked()
  ;(checkbox.element() as HTMLElement).focus()
  await userEvent.keyboard(" ")
  await expect.element(checkbox).not.toBeChecked()
})
test("submits its name only while checked", async () => {
  const screen = await render(example)
  const data = () => [...new FormData(screen.container.querySelector("form")!).keys()]
  expect(data()).toEqual([])
  await screen.getByRole("checkbox").click()
  expect(data()).toEqual(["terms"])
})
test("shows and announces the indeterminate state", async () => {
  const screen = await render(<Checkbox indeterminate aria-label="Select all" />)
  await expect.element(screen.getByRole("checkbox")).toHaveAttribute("aria-checked", "mixed")
  expect(
    [...screen.container.querySelectorAll("svg")].filter((icon) => icon.checkVisibility({ opacityProperty: true })),
  ).toHaveLength(1)
})
test("is marked invalid and described by the error of its Field", async () => {
  const screen = await render(
    <Field orientation="horizontal" invalid>
      <Checkbox />
      <FieldLabel>Terms</FieldLabel>
      <FieldError match>Accept to go on.</FieldError>
    </Field>,
  )
  await expect.element(screen.getByRole("checkbox")).toHaveAttribute("aria-invalid", "true")
  await expect.element(screen.getByRole("checkbox")).toHaveAccessibleDescription("Accept to go on.")
})
test("the pointer target is at least 24 by 24 pixels in dense", async () => {
  const screen = await render(
    <div data-density="dense" className="p-8">
      <Checkbox aria-label="Row" />
    </div>,
  )
  const box = screen.getByRole("checkbox").element().getBoundingClientRect()
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2]
  for (const [dx, dy] of [
    [-11.5, 0],
    [11.5, 0],
    [0, -11.5],
    [0, 11.5],
  ] as const) {
    expect(document.elementFromPoint(x + dx, y + dy)).toBe(screen.getByRole("checkbox").element())
  }
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  const screen = await render(
    <>
      {example}
      <Checkbox defaultChecked aria-label="Row" />
    </>,
  )
  await expectNoAxeViolations(screen.container)
})
