import { expect, test } from "vitest"
import { page } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { Unfold } from "./unfold"

const place = (text?: string) => (
  <div>
    <Unfold>{text && <button type="button">{text}</button>}</Unfold>
    <p>Below</p>
  </div>
)
const root = () => document.querySelector<HTMLElement>("[data-slot=unfold]")!
const height = () => root().getBoundingClientRect().height

test("empty, it takes no room and cannot be reached", async () => {
  await render(place())
  expect(height()).toBe(0)
  expect(root()).toHaveAttribute("inert")
})
test("it opens step by step, and what goes is seen until it is closed", async () => {
  const screen = await render(place())
  await screen.rerender(place("Why"))
  const first = height()
  await settle()
  expect(first).toBeLessThan(height())
  await expect.element(page.getByRole("button", { name: "Why" })).toBeVisible()
  await screen.rerender(place())
  expect(root().textContent).toBe("Why")
  expect(root()).toHaveAttribute("inert")
  await expect.poll(() => root().textContent).toBe("")
  expect(height()).toBe(0)
})
test("other content takes the place of the old one at once", async () => {
  const screen = await render(place("One"))
  await screen.rerender(place("Two"))
  expect(root().textContent).toBe("Two")
  expect(root()).not.toHaveAttribute("inert")
})
