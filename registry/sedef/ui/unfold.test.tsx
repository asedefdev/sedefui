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
test("in a column, it gives back the room beside it while it is closed", async () => {
  const gap = 24
  const list = (text?: string) => (
    <div data-testid="place" style={{ display: "flex", flexDirection: "column", rowGap: gap }}>
      <p>Above</p>
      <Unfold>{text && <button type="button">{text}</button>}</Unfold>
      <p>Below</p>
    </div>
  )
  const between = () => {
    const [above, below] = [...document.querySelectorAll("p")].map((one) => one.getBoundingClientRect())
    return below!.top - above!.bottom
  }
  const screen = await render(list())
  expect(between()).toBe(gap)
  await screen.rerender(list("Why"))
  expect(between()).toBeLessThan(gap * 2)
  await settle()
  expect(between()).toBeCloseTo(gap * 2 + height(), 0)
  await screen.rerender(list())
  await expect.poll(between).toBe(gap)
  document.querySelector<HTMLElement>("[data-testid=place]")!.style.rowGap = "10px"
  await expect.poll(between).toBe(10)
})
