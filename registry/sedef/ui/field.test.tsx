import * as React from "react"
import { expect, test } from "vitest"
import { userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { Checkbox } from "./checkbox"
import {
  Field,
  FieldChoices,
  FieldDescription,
  FieldError,
  FieldFix,
  FieldItem,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "./field"
import { Input } from "./input"
import { RadioGroup, RadioGroupItem } from "./radio-group"

const example = (
  <Field invalid>
    <FieldLabel>Email</FieldLabel>
    <Input />
    <FieldDescription>Work address</FieldDescription>
    <FieldError match>Required</FieldError>
  </Field>
)

test("wires label, description and error to the input", async () => {
  const screen = await render(example)
  const input = screen.getByRole("textbox", { name: "Email" })
  await expect.element(input).toHaveAccessibleDescription(/Work address.*Required/)
  await expect.element(input).toHaveAttribute("aria-invalid", "true")
})
test("clicking the label focuses the input", async () => {
  const screen = await render(example)
  await screen.getByText("Email").click()
  expect(document.activeElement).toBe(screen.getByRole("textbox").element())
})
test("disabling the field disables its input", async () => {
  const screen = await render(
    <Field disabled>
      <FieldLabel>Email</FieldLabel>
      <Input />
    </Field>,
  )
  await expect.element(screen.getByRole("textbox")).toBeDisabled()
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  document.documentElement.classList.toggle("dark", theme === "dark")
  const screen = await render(example)
  await expectNoAxeViolations(screen.container)
})

test("an error takes the place of the description, so that nothing below moves", async () => {
  const email = (invalid: boolean) => (
    <Field invalid={invalid}>
      <FieldLabel>Email</FieldLabel>
      <Input />
      <FieldDescription>Work address</FieldDescription>
      <FieldError match={invalid}>Required</FieldError>
    </Field>
  )
  const screen = await render(email(false))
  await settle()
  const height = () => screen.container.querySelector("[data-slot=field]")!.getBoundingClientRect().height
  const before = height()
  await screen.rerender(email(true))
  await settle()
  expect(height()).toBe(before)
  expect(screen.getByText("Work address").element().checkVisibility({ opacityProperty: true })).toBe(false)
  await expect.element(screen.getByRole("textbox")).toHaveAccessibleDescription(/Work address.*Required/)
})
test("FieldFix puts the right value in and leaves the focus in the control", async () => {
  function Email() {
    const [value, setValue] = React.useState("ada.example.com")
    const isWrong = !value.includes("@")
    return (
      <Field invalid={isWrong}>
        <FieldLabel>Email</FieldLabel>
        <Input value={value} onChange={(event) => setValue(event.target.value)} />
        <FieldError match={isWrong}>
          No @. <FieldFix onClick={() => setValue("ada@example.com")}>Use ada@example.com</FieldFix>
        </FieldError>
      </Field>
    )
  }
  const screen = await render(
    <form
      onSubmit={() => {
        throw new Error("It must not send the form.")
      }}
    >
      <Email />
    </form>,
  )
  await screen.getByRole("button", { name: "Use ada@example.com" }).click()
  await expect.element(screen.getByRole("textbox")).toHaveValue("ada@example.com")
  expect(document.activeElement).toBe(screen.getByRole("textbox").element())
  await expect.element(screen.getByRole("button")).not.toBeInTheDocument()
})

const roles = (
  <Field name="role">
    <FieldSet render={<RadioGroup defaultValue="viewer" />}>
      <FieldLegend>Role</FieldLegend>
      <FieldChoices>
        {["viewer", "editor", "owner"].map((role) => (
          <FieldItem key={role}>
            <RadioGroupItem value={role} />
            <FieldLabel>{role}</FieldLabel>
            <FieldDescription>What {role} may do</FieldDescription>
          </FieldItem>
        ))}
      </FieldChoices>
    </FieldSet>
  </Field>
)
const news = (
  <Field>
    <FieldSet>
      <FieldLegend>News</FieldLegend>
      <FieldChoices>
        {["Orders", "Stock", "Payments"].map((name) => (
          <FieldItem key={name}>
            <Checkbox disabled={name === "Payments"} />
            <FieldLabel>{name}</FieldLabel>
          </FieldItem>
        ))}
      </FieldChoices>
    </FieldSet>
  </Field>
)
const rows = () => [...document.querySelectorAll<HTMLElement>("[data-slot=field-item]")]

test.each([
  ["ltr", 12],
  ["rtl", 12],
])("in FieldChoices the plate goes to the row that is pressed, wherever it is pressed, in %s", async (dir, inset) => {
  const screen = await render(
    <div dir={dir} style={{ width: 360 }}>
      {roles}
    </div>,
  )
  const plate = document.querySelector<HTMLElement>("[data-slot=field-choices] > [data-under]")!
  expect(plate.offsetTop).toBe(rows()[0]!.offsetTop)
  for (const [row, x] of [
    [2, inset],
    [1, 180],
  ] as const) {
    await userEvent.click(rows()[row]!, { position: { x, y: rows()[row]!.offsetHeight - 6 } })
    await expect.element(screen.getByRole("radio", { name: ["viewer", "editor", "owner"][row]! })).toBeChecked()
    await settle()
    expect([plate.offsetTop, plate.offsetHeight]).toEqual([rows()[row]!.offsetTop, rows()[row]!.offsetHeight])
  }
})
test("checkboxes on a bed are pressed by their row, and a disabled one is not", async () => {
  const screen = await render(<div style={{ width: 360 }}>{news}</div>)
  for (const row of rows()) await userEvent.click(row, { position: { x: 200, y: 8 } })
  expect(
    screen
      .getByRole("checkbox")
      .elements()
      .map((box) => box.getAttribute("aria-checked")),
  ).toEqual(["true", "true", "false"])
  await settle()
  // Two that touch lie on one plate.
  const corner = (row: number) => {
    const { borderTopLeftRadius, borderBottomLeftRadius } = getComputedStyle(rows()[row]!, "::before")
    return [borderTopLeftRadius, borderBottomLeftRadius].map(parseFloat).map((radius) => radius > 0)
  }
  expect([corner(0), corner(1)]).toEqual([
    [true, false],
    [false, true],
  ])
})
test.each(["light", "dark"])("choices on a bed have no axe violations in %s", async (theme) => {
  document.documentElement.classList.toggle("dark", theme === "dark")
  const screen = await render(
    <div>
      {roles}
      {news}
    </div>,
  )
  await expectNoAxeViolations(screen.container)
})
