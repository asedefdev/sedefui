import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"

import { type StepLeft, StepsLeft } from "./steps-left"

const labels = {
  left: (steps: number, minutes: number) => `${steps} left, ${minutes} minutes`,
  ready: "Everything is ready",
  minutes: (minutes: number) => `${minutes} min`,
  done: "Done",
}
const steps: StepLeft[] = [
  { id: "company", name: "Company", minutes: 2, action: "Fill in", isDone: true },
  { id: "bank", name: "Bank", minutes: 4, action: "Connect" },
  { id: "limit", name: "Limits", minutes: 3, action: "Set" },
  { id: "sso", name: "Sign-in", minutes: 9, action: "Remind", waits: "Omar has to allow it" },
]
const show = (all = steps, onAction: (id: string) => void | Promise<void> = () => {}) => (
  <StepsLeft title="Before the first payment" steps={all} onAction={onAction} labels={labels} />
)
const seen = () =>
  page
    .getByRole("button")
    .elements()
    .filter((one) => getComputedStyle(one).opacity === "1")
    .map((one) => one.ariaLabel)

test("counts what is left, and only the minutes of this person", async () => {
  await render(show())
  await expect.poll(() => page.getByRole("status").element().textContent).toContain("3 left, 7 minutes")
  await settle()
  expect(seen()).toEqual(["Connect: Bank", "Remind: Sign-in"])
})

test("Tab brings the button of the next step, and Enter does it", async () => {
  const act = vi.fn()
  await render(show(steps, act))
  await userEvent.tab()
  await userEvent.tab()
  await settle()
  expect(seen()).toEqual(["Set: Limits", "Remind: Sign-in"])
  await userEvent.keyboard("{Enter}")
  expect(act).toHaveBeenCalledExactlyOnceWith("limit")
})

test("a press on a row only shows its button, and moves nothing", async () => {
  const act = vi.fn()
  await render(show(steps, act))
  const tops = () => [...document.querySelectorAll("li")].map((one) => one.getBoundingClientRect().top)
  const before = tops()
  await userEvent.click(page.getByText("Limits", { exact: true }))
  await settle()
  expect(seen()).toContain("Set: Limits")
  expect(tops()).toEqual(before)
  expect(act).not.toHaveBeenCalled()
})

test("the button is busy while the promise runs", async () => {
  let end = () => {}
  const act = vi.fn(() => new Promise<void>((resolve) => (end = resolve)))
  await render(show(steps, act))
  const button = page.getByRole("button", { name: /Connect/ })
  await userEvent.click(button)
  await expect.element(button).toHaveAttribute("aria-busy", "true")
  end()
  await expect.element(button).not.toHaveAttribute("aria-busy", "true")
})

test("says when nothing is left, and offers nothing more", async () => {
  await render(show(steps.map((one) => ({ ...one, isDone: true }))))
  await expect.poll(() => page.getByRole("status").element().textContent).toContain("Everything is ready")
  await userEvent.tab()
  expect(document.activeElement).toBe(document.body)
  await settle()
  expect(seen()).toEqual([])
})

test.each(["light", "dark"] as const)("is accessible in %s", async (theme) => {
  setTheme(theme)
  await render(<div className="bg-background p-4 text-foreground">{show()}</div>)
  await settle()
  await expectNoAxeViolations(document.body)
})
