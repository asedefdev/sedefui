import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"

import { OneTimeCode } from "./one-time-code"

const labels = {
  digit: (place: number, of: number) => `Digit ${place} of ${of}`,
  help: "Checked when complete",
  checking: "Checking",
  wrong: (tries?: number) => `Not right, ${tries} left`,
  locked: "That was the last try",
  failed: "Could not be checked",
  right: "You are in",
  resend: "Send a new code",
  resendIn: (time: string) => `New code in ${time}`,
}
const show = (props: Partial<React.ComponentProps<typeof OneTimeCode>> = {}) => (
  <OneTimeCode label="Code" onCheck={async () => true} labels={labels} {...props} />
)
const digit = (place: number) => page.getByRole("textbox", { name: `Digit ${place} of 6` })
const code = () =>
  page
    .getByRole("textbox")
    .elements()
    .map((one) => (one as HTMLInputElement).value)
    .join("")

test("is checked as soon as it is complete", async () => {
  const check = vi.fn(async () => true)
  await render(show({ onCheck: check }))
  await userEvent.click(digit(1))
  await userEvent.keyboard("48291")
  expect(check).not.toHaveBeenCalled()
  await userEvent.keyboard("3")
  expect(check).toHaveBeenCalledExactlyOnceWith("482913")
  await expect.poll(() => page.getByRole("status").element().textContent).toContain("You are in")
})

test("the plate keeps its distance from the bed at both ends, and is there from the start", async () => {
  await render(show({ autoFocus: true }))
  const bed = page.getByRole("group", { name: "Code" }).element()
  const plate = bed.querySelector("[data-under]")!
  await expect.poll(() => plate.hasAttribute("data-on")).toBe(true)
  const around = bed.getBoundingClientRect()
  const first = digit(1).element().getBoundingClientRect()
  const last = digit(6).element().getBoundingClientRect()
  expect(first.left - around.left).toBeCloseTo(first.top - around.top, 0)
  expect(around.right - last.right).toBeCloseTo(first.top - around.top, 0)
})

test("gives way where there is little room, and never sticks out", async () => {
  await render(
    <div style={{ width: 260 }} className="flex">
      <div data-testid="card" className="w-96">
        {show()}
      </div>
    </div>,
  )
  expect(page.getByTestId("card").element().getBoundingClientRect().width).toBe(260)
  expect(page.getByRole("group", { name: "Code" }).element().getBoundingClientRect().width).toBeLessThanOrEqual(260)
})

test("a pasted code fills every place, with its spaces", async () => {
  const check = vi.fn(async () => true)
  await render(show({ onCheck: check }))
  await userEvent.click(digit(1))
  const data = new DataTransfer()
  data.setData("text/plain", "482 913")
  digit(1)
    .element()
    .dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }))
  await expect.poll(() => check.mock.calls).toEqual([["482913"]])
})

test("a wrong one stands for a moment, then the first place waits for the next", async () => {
  await render(show({ onCheck: async () => false, tries: 2 }))
  await userEvent.click(digit(1))
  await userEvent.keyboard("111111")
  await expect.poll(() => page.getByRole("status").element().textContent).toContain("Not right, 2 left")
  expect(code()).toBe("111111")
  await expect.poll(code, { timeout: 3000 }).toBe("")
  await expect.element(digit(1)).toHaveFocus()
  await expect.poll(() => page.getByRole("status").element().textContent).toContain("Not right, 2 left")
})

test("when it could not be checked, the code stays and Enter asks again", async () => {
  const error = vi.spyOn(console, "error").mockImplementation(() => {})
  const check = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValue(true)
  await render(show({ onCheck: check }))
  await userEvent.click(digit(1))
  await userEvent.keyboard("482913")
  await expect.poll(() => page.getByRole("status").element().textContent).toContain("Could not be checked")
  expect(code()).toBe("482913")
  await userEvent.keyboard("{Enter}")
  await expect.poll(() => page.getByRole("status").element().textContent).toContain("You are in")
  expect(check).toHaveBeenCalledTimes(2)
  error.mockRestore()
})

test("without a try left nothing can be typed", async () => {
  await render(show({ tries: 0, onResend: () => {} }))
  await expect.poll(() => page.getByRole("status").element().textContent).toContain("That was the last try")
  await expect.element(digit(1)).toBeDisabled()
  await expect.element(page.getByRole("button", { name: "Send a new code" })).toBeEnabled()
})

test("counts down to the next code, and then offers it", async () => {
  const resend = vi.fn()
  await render(show({ resendAt: Date.now() + 2000, onResend: resend }))
  const button = page.getByRole("button")
  await expect.element(button).toBeDisabled()
  await expect.element(page.getByText(/New code in 0:0\d/)).toBeVisible()
  await expect.element(button, { timeout: 4000 }).toBeEnabled()
  await userEvent.click(button)
  expect(resend).toHaveBeenCalledOnce()
})

test.each(["light", "dark"] as const)("is accessible in %s, and reads from left to right in Arabic", async (theme) => {
  setTheme(theme)
  await render(
    <div dir="rtl" className="bg-background p-4 text-foreground">
      {show({ onResend: () => {} })}
    </div>,
  )
  const left = (place: number) => digit(place).element().getBoundingClientRect().left
  expect(left(1)).toBeLessThan(left(6))
  await settle()
  await expectNoAxeViolations(document.body)
})
