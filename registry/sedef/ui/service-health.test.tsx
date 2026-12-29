import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { healthNow, healthServices, serviceHealthLabels } from "../../../examples/service-health"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { settle } from "@/registry/test/animations"
import { setTheme } from "@/registry/test/theme"
import { ServiceHealth, type ServiceHealthProps } from "./service-health"

const labels = serviceHealthLabels("en")
function Health({ start = "2026-12-12", ...props }: { start?: string } & Partial<ServiceHealthProps>) {
  const [day, setDay] = React.useState(start)
  return (
    <main data-day={day} style={{ width: 900 }}>
      <ServiceHealth
        label="Systems"
        state="All work."
        services={healthServices}
        now={healthNow}
        value={day}
        onValueChange={setDay}
        locale="en-GB"
        labels={labels}
        {...props}
      />
    </main>
  )
}
const day = () => document.querySelector("main")!.dataset.day
const plate = () => page.getByRole("slider", { name: labels.day })
const text = () => document.querySelector("main")!.textContent
/** The place of a day in the first row. */
const placeOf = (index: number) => document.querySelectorAll("[data-field]")[1]!.children[index + 1]!

test("says what happened on the day, to whom, and how long it took", async () => {
  await render(<Health />)
  await expect.poll(text).toContain("The certificate of the bank had run out.")
  expect(text().replaceAll("\u00a0", " ")).toContain("1 hr 47 mins out")
  expect(text()).toContain("It waited for the bank to check account numbers.")
  await expect.element(plate()).toHaveAttribute("aria-valuetext", expect.stringContaining("Payments to the bank, 1"))
})
test("the keys go from day to day, and Page Up and Page Down from trouble to trouble", async () => {
  await render(<Health />)
  ;(plate().element() as HTMLElement).focus()
  await userEvent.keyboard("{ArrowRight}")
  await expect.poll(day).toBe("2026-12-13")
  expect(text()).toContain(labels.quiet)
  await userEvent.keyboard("{PageUp}")
  await expect.poll(day).toBe("2026-12-28")
  await userEvent.keyboard("{PageDown}{PageDown}")
  await expect.poll(day).toBe("2026-12-04")
  await userEvent.keyboard("{Home}{ArrowLeft}")
  await expect.poll(day).toBe("2026-09-30")
})
test("the buttons go to the next trouble, and stop at the last", async () => {
  await render(<Health />)
  await page.getByRole("button", { name: labels.after }).click()
  await expect.poll(day).toBe("2026-12-28")
  await expect.element(page.getByRole("button", { name: labels.after })).toBeDisabled()
  expect(text()).toContain("since 08:12")
})
test("a press beside a day with trouble takes that day", async () => {
  await render(<Health start="2026-12-28" />)
  // The 12th is the 74th day, and the one after it was calm.
  const { left, width, top, height } = placeOf(74).getBoundingClientRect()
  const at = { bubbles: true, button: 0, pointerId: 1, clientX: left + width / 2, clientY: top + height / 2 }
  placeOf(74).dispatchEvent(new PointerEvent("pointerdown", at))
  window.dispatchEvent(new PointerEvent("pointerup", at))
  await expect.poll(day).toBe("2026-12-12")
})
test("the plate is pulled over the days, and Escape puts it back", async () => {
  await render(<Health />)
  const [from, to] = [placeOf(73), placeOf(65)].map((one) => one.getBoundingClientRect())
  const at = (box: DOMRect) => ({
    bubbles: true,
    button: 0,
    pointerId: 1,
    clientX: box.left + box.width / 2,
    clientY: box.top + 4,
  })
  const pointer = vi.spyOn(HTMLElement.prototype, "setPointerCapture").mockImplementation(() => {})
  plate()
    .element()
    .dispatchEvent(new PointerEvent("pointerdown", at(from!)))
  window.dispatchEvent(new PointerEvent("pointermove", at(to!)))
  await expect.poll(day).toBe("2026-12-04")
  window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }))
  await expect.poll(day).toBe("2026-12-12")
  pointer.mockRestore()
})
test("on a page from right to left the left arrow goes on in time", async () => {
  document.documentElement.dir = "rtl"
  try {
    await render(<Health />)
    ;(plate().element() as HTMLElement).focus()
    await userEvent.keyboard("{ArrowLeft}")
    await expect.poll(day).toBe("2026-12-13")
    await settle()
    const [bed, own] = [placeOf(0).parentElement!, plate().element()].map((one) => one.getBoundingClientRect())
    // It lies at the end of the time, which is on the left here.
    expect(own!.left - bed!.left).toBeLessThan(bed!.width / 3)
  } finally {
    document.documentElement.dir = "ltr"
  }
})
for (const theme of ["light", "dark"])
  test(`everybody can use it, ${theme}`, async () => {
    setTheme(theme)
    try {
      await render(<Health />)
      await settle()
      await expectNoAxeViolations(document.querySelector("main")!)
    } finally {
      setTheme("light")
    }
  })
