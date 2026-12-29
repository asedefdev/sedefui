import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { settle } from "@/registry/test/animations"
import { setTheme } from "@/registry/test/theme"
import { ToggleGroup, ToggleGroupItem, type ToggleGroupProps } from "./toggle-group"

const days = ["Mo", "Tu", "We", "Th", "Fr"]
function Days({ start = [], onValueChange, off, ...props }: ToggleGroupProps & { start?: string[]; off?: string }) {
  const [value, setValue] = React.useState(start)
  return (
    <ToggleGroup
      aria-label="Days"
      value={value}
      onValueChange={(next) => {
        setValue(next)
        onValueChange?.(next)
      }}
      {...props}
    >
      {days.map((day) => (
        <ToggleGroupItem key={day} value={day} disabled={day === off}>
          {day}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
const button = (name: string) => page.getByRole("button", { name })
const on = () => [...document.querySelectorAll("[data-pressed]")].map((one) => one.textContent)
/** Presses on the first, goes over the others, and lets go. */
function pull(names: string[], end: "up" | "escape" = "up") {
  const at = (name: string) => {
    const { left, width, top, height } = button(name).element().getBoundingClientRect()
    return { clientX: left + width / 2, clientY: top + height / 2 }
  }
  const [first] = names
  const fire = (type: string, name: string) =>
    button(first!)
      .element()
      .dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, button: 0, buttons: 1, ...at(name) }))
  fire("pointerdown", first!)
  for (const name of names) fire("pointermove", name)
  if (end === "up") fire("pointerup", names.at(-1)!)
  else window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }))
}

test("a press switches one and leaves the others, and the app gets them in their order", async () => {
  const change = vi.fn()
  await render(<Days start={["We"]} onValueChange={change} />)
  await button("Mo").click()
  expect(change).toHaveBeenLastCalledWith(["Mo", "We"])
  await button("We").click()
  expect(change).toHaveBeenLastCalledWith(["Mo"])
  await expect.element(button("Mo")).toHaveAttribute("aria-pressed", "true")
})
test("the arrow keys go from one to the next, and Space switches", async () => {
  await render(<Days />)
  ;(button("Mo").element() as HTMLElement).focus()
  await userEvent.keyboard("{ArrowRight}{ArrowRight} ")
  await expect.poll(on).toEqual(["We"])
  expect(document.activeElement).toBe(button("We").element())
})
test("a pull across them switches all to what the first one becomes, and back when it returns", async () => {
  await render(<Days start={["We"]} />)
  pull(["Mo", "Tu", "We", "Th", "We"])
  await expect.poll(on).toEqual(["Mo", "Tu", "We"])
  pull(["We", "Tu", "Mo"])
  await expect.poll(on).toEqual([])
})
test("Escape gives a pull up", async () => {
  await render(<Days start={["Fr"]} />)
  pull(["Mo", "Tu", "We"], "escape")
  await expect.poll(on).toEqual(["Fr"])
})
test("a pull passes over one that is disabled, and does nothing in a disabled group", async () => {
  const screen = await render(<Days off="Tu" />)
  pull(["Mo", "Tu", "We"])
  await expect.poll(on).toEqual(["Mo", "We"])
  await screen.unmount()
  const change = vi.fn()
  await render(<Days disabled onValueChange={change} />)
  pull(["Mo", "Tu"])
  expect(change).not.toHaveBeenCalled()
})
test("what is on but not shown stays on", async () => {
  const change = vi.fn()
  await render(<Days start={["Sa"]} onValueChange={change} />)
  await button("Mo").click()
  expect(change).toHaveBeenLastCalledWith(["Mo", "Sa"])
})
test("a form gets one entry for each", async () => {
  await render(
    <form>
      <ToggleGroup aria-label="Days" name="days" defaultValue={["Mo"]}>
        <ToggleGroupItem value="Mo">Mo</ToggleGroupItem>
        <ToggleGroupItem value="Tu">Tu</ToggleGroupItem>
      </ToggleGroup>
    </form>,
  )
  await button("Tu").click()
  await expect.poll(() => new FormData(document.querySelector("form")!).getAll("days")).toEqual(["Mo", "Tu"])
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  await render(
    <main>
      <Days start={["Mo", "Tu"]} />
    </main>,
  )
  await settle()
  await expectNoAxeViolations(document.body)
})
