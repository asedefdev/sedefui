import * as React from "react"
import { beforeEach, expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { TimeZones, type TimeZonesProps } from "./time-zones"

const labels: TimeZonesProps["labels"] = {
  time: "Toplantı",
  states: { work: "işte", awake: "uyanık", asleep: "uykuda" },
  sentence: ({ atWork, awake, asleep }) => `İşte: ${atWork}. Uyanık: ${awake}. Uykuda: ${asleep}.`,
  best: ({ from, to, isWork }) => `${from} – ${to} ${isWork ? "işte" : "uyanık"}`,
  never: "Uyan saat yok",
  change: (minutes) => `saat ${minutes} dakika`,
}
const izmir = { id: "izmir", name: "İzmir", zone: "Europe/Istanbul" }
const berlin = { id: "berlin", name: "Berlin", zone: "Europe/Berlin" }
const pune = { id: "pune", name: "Pune", zone: "Asia/Kolkata" }
const toronto = { id: "toronto", name: "Toronto", zone: "America/Toronto" }
const onValueChange = vi.fn()
beforeEach(async () => {
  onValueChange.mockClear()
  await page.viewport(1200, 800)
})
function Example({ dir, value: first = "2027-02-10T09:00:00.000Z", ...props }: Partial<TimeZonesProps>) {
  const [value, setValue] = React.useState(first)
  return (
    <div dir={dir} className="w-[56rem]">
      <TimeZones
        label="Ofisler"
        places={[izmir, berlin, pune]}
        value={value}
        onValueChange={(next) => {
          onValueChange(next)
          setValue(next)
        }}
        locale="tr"
        labels={labels}
        {...props}
      />
    </div>
  )
}
const text = () => page.getByRole("group", { name: "Ofisler" }).element().textContent
const slider = () => page.getByRole("slider", { name: "Toplantı" })

test("a short time can be taken beside its plate, and the light stays on the plate", async () => {
  await render(<Example />)
  const plate = slider().element()
  await settle()
  const { left, right, top, height } = plate.getBoundingClientRect()
  for (const x of [left - 10, (left + right) / 2, right + 10])
    expect(document.elementFromPoint(x, top + height / 2)?.closest("[role=slider]"), `${x - left}`).toBe(plate)
  expect(plate.querySelector(":scope > .nacre")!.getBoundingClientRect().width).toBeCloseTo(right - left)
})
test("one hour is said in every place, half hours too", async () => {
  await render(<Example />)
  for (const time of ["12.00", "10.00", "14.30"]) await expect.poll(text).toContain(time)
  await expect.poll(text).toContain("İşte: İzmir,Berlin,Pune.")
  await expect.element(slider()).toHaveAttribute("aria-valuetext", expect.stringContaining("Pune 14.30"))
})
test("a press goes to the first time that suits everybody", async () => {
  await render(<Example value="2027-02-10T20:00:00.000Z" />)
  await expect.poll(text).toContain("Uykuda: İzmir,Pune.")
  await page.getByRole("button", { name: "11.00 – 14.30 işte" }).click()
  expect(onValueChange).toHaveBeenCalledExactlyOnceWith("2027-02-10T08:00:00.000Z")
})
test("without a common time at work it is one when all are awake, or none", async () => {
  const screen = await render(<Example places={[izmir, berlin, toronto]} />)
  await expect.element(page.getByRole("button", { name: /uyanık$/ })).toBeVisible()
  await screen.rerender(<Example places={[izmir, toronto]} awake={["08:00", "14:00"]} />)
  await expect.poll(text).toContain("Uyan saat yok")
})
test("the arrow keys move it, and another day has the same time", async () => {
  await render(<Example />)
  slider().element().focus()
  await userEvent.keyboard("{ArrowRight}")
  expect(onValueChange).toHaveBeenLastCalledWith("2027-02-10T09:30:00.000Z")
  await userEvent.keyboard("{PageUp}")
  expect(onValueChange).toHaveBeenLastCalledWith("2027-02-11T09:30:00.000Z")
  await userEvent.keyboard("{Home}")
  expect(onValueChange).toHaveBeenLastCalledWith("2027-02-10T21:00:00.000Z")
})
test("when the clocks change, the day is shorter, it says so, and the next day keeps the time", async () => {
  await render(<Example places={[berlin, izmir]} value="2027-03-27T09:00:00.000Z" />)
  await expect.element(slider()).toHaveAttribute("aria-valuemax", String(24 * 60 - 30))
  slider().element().focus()
  await userEvent.keyboard("{PageUp}")
  // Ten in Berlin is an hour earlier in the world now.
  expect(onValueChange).toHaveBeenLastCalledWith("2027-03-28T08:00:00.000Z")
  await expect.element(slider()).toHaveAttribute("aria-valuemax", String(23 * 60 - 30))
  await expect.poll(text).toContain("saat 60 dakika")
})
/** Pulls the plate sideways. */
async function pull(by: number, drop = true) {
  const element = slider().element()
  const { left, top, width, height } = element.getBoundingClientRect()
  const [x, y] = [left + width / 2, top + height / 2]
  const fire = (type: string, at: number, on: EventTarget = window) =>
    on.dispatchEvent(
      new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, button: 0, clientX: at, clientY: y }),
    )
  fire("pointerdown", x, element)
  fire("pointermove", x + Math.sign(by) * 6)
  fire("pointermove", x + by)
  if (drop) fire("pointerup", x + by)
  await new Promise(requestAnimationFrame)
}
const hour = () => slider().element().getBoundingClientRect().width
test("it is pulled in half hours, all answer at once, and Escape puts it back", async () => {
  vi.spyOn(Element.prototype, "setPointerCapture").mockImplementation(() => {})
  await render(<Example />)
  await settle()
  await pull(hour() * 2.4, false)
  await expect.poll(text).toContain("17.00")
  expect(onValueChange).not.toHaveBeenCalled()
  await userEvent.keyboard("{Escape}")
  await expect.poll(text).toContain("14.30")
  await settle()
  await pull(hour() * 2.4)
  expect(onValueChange).toHaveBeenCalledExactlyOnceWith("2027-02-10T11:30:00.000Z")
})
test("from right to left the day begins on the right", async () => {
  vi.spyOn(Element.prototype, "setPointerCapture").mockImplementation(() => {})
  await render(<Example dir="rtl" />)
  await settle()
  await pull(hour() * -2)
  expect(onValueChange).toHaveBeenLastCalledWith("2027-02-10T11:00:00.000Z")
  slider().element().focus()
  await userEvent.keyboard("{ArrowLeft}")
  expect(onValueChange).toHaveBeenLastCalledWith("2027-02-10T11:30:00.000Z")
})
test("without places nothing breaks", async () => {
  await render(<Example places={[]} />)
  await expect.element(slider()).toBeVisible()
  expect(document.body.innerHTML).not.toContain("NaN")
})
test.each(["light", "dark"])("has no accessibility violations in %s", async (theme) => {
  setTheme(theme)
  const { container } = await render(<Example places={[izmir, berlin, toronto]} />)
  await settle()
  await expectNoAxeViolations(container)
})
