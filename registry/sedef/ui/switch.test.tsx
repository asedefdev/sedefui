import { expect, test } from "vitest"
import { userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Field, FieldDescription, FieldError, FieldLabel } from "./field"
import { Switch } from "./switch"

const example = (
  <form>
    <Field orientation="horizontal" name="digest">
      <FieldLabel>Weekly digest</FieldLabel>
      <Switch />
      <FieldDescription>Sent on Mondays.</FieldDescription>
    </Field>
  </form>
)

test("clicking the label turns it on, and Space turns it off", async () => {
  const screen = await render(example)
  const control = screen.getByRole("switch", { name: "Weekly digest" })
  await screen.getByText("Weekly digest").click()
  await expect.element(control).toBeChecked()
  expect([...new FormData(screen.container.querySelector("form")!).keys()]).toEqual(["digest"])
  ;(control.element() as HTMLElement).focus()
  await userEvent.keyboard(" ")
  await expect.element(control).not.toBeChecked()
})
test("sits at the end of the row when the label comes first", async () => {
  const screen = await render(<div style={{ width: 400 }}>{example}</div>)
  const row = screen.container.firstElementChild!.getBoundingClientRect()
  expect(screen.getByRole("switch").element().getBoundingClientRect().right).toBeCloseTo(row.right, 0)
})
test("the whole row can be pressed, and a link in it still works", async () => {
  const screen = await render(
    <div style={{ width: 400 }}>
      <Field orientation="horizontal">
        <FieldLabel>Digest</FieldLabel>
        <Switch />
        <FieldDescription>
          Read <a href="#more">more</a>
        </FieldDescription>
      </Field>
    </div>,
  )
  await userEvent.click(screen.container.querySelector("[data-slot=field]")!, { position: { x: 200, y: 30 } })
  await expect.element(screen.getByRole("switch")).toBeChecked()
  await screen.getByRole("link").click()
  expect(location.hash).toBe("#more")
  await expect.element(screen.getByRole("switch")).toBeChecked()
})
test("the thumb stays inside the track in both directions", async () => {
  for (const dir of ["ltr", "rtl"]) {
    const screen = await render(
      <div dir={dir} className="p-4">
        <Switch defaultChecked aria-label={dir} />
      </div>,
    )
    const track = screen.getByRole("switch", { name: dir }).element()
    const [outer, inner] = [
      track.getBoundingClientRect(),
      track.querySelector("[data-slot=switch-thumb]")!.getBoundingClientRect(),
    ]
    expect(inner.left).toBeGreaterThanOrEqual(outer.left)
    expect(inner.right).toBeLessThanOrEqual(outer.right)
    expect(dir === "ltr" ? inner.left - outer.left : outer.right - inner.right).toBeGreaterThan(8)
  }
})
test("the pointer target is at least 24 pixels high", async () => {
  const screen = await render(
    <div className="p-8">
      <Switch aria-label="On" />
    </div>,
  )
  const element = screen.getByRole("switch").element()
  const box = element.getBoundingClientRect()
  for (const dy of [-11.5, 11.5])
    expect(document.elementFromPoint(box.x + 16, box.y + box.height / 2 + dy)).toBe(element)
})
test("is marked invalid and described by the error of its Field", async () => {
  const screen = await render(
    <Field invalid>
      <FieldLabel>Terms</FieldLabel>
      <Switch />
      <FieldError match>Turn it on.</FieldError>
    </Field>,
  )
  await expect.element(screen.getByRole("switch")).toHaveAttribute("aria-invalid", "true")
  await expect.element(screen.getByRole("switch")).toHaveAccessibleDescription("Turn it on.")
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  const screen = await render(
    <>
      {example}
      <Switch defaultChecked aria-label="On" />
    </>,
  )
  await expectNoAxeViolations(screen.container)
})
