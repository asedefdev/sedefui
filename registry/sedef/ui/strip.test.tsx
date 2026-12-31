import { beforeEach, expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"

import { Strip } from "./strip"

const labels = {
  previous: "Previous documents",
  next: "Next documents",
  place: (from: string, to: string, all: string) => (from === to ? `${from} of ${all}` : `${from} to ${to} of ${all}`),
}
function Documents({ many = 10, width = 720, dir }: { many?: number; width?: number; dir?: string }) {
  return (
    <div dir={dir} style={{ width, height: 2000 }}>
      <Strip label="Documents" labels={labels} locale="en" empty="No documents yet">
        {Array.from({ length: many }, (_, at) => (
          <a key={at} href={`#${at + 1}`} style={{ height: 120 }}>
            Document {at + 1}
          </a>
        ))}
      </Strip>
    </div>
  )
}
const place = () => page.getByRole("status")
const next = () => page.getByRole("button", { name: "Next documents" })
const previous = () => page.getByRole("button", { name: "Previous documents" })
const list = () => page.getByRole("list", { name: "Documents" })
/** Whether one lies wholly in view, and at the edge where the row begins. */
const isFirst =
  (name: string, isRight = false) =>
  () => {
    const [one, row] = [page.getByRole("link", { name, exact: true }).element(), list().element()].map((element) =>
      element.getBoundingClientRect(),
    ) as [DOMRect, DOMRect]
    return Math.abs(isRight ? row.right - 12 - one.right : one.left - row.left - 12) < 2
  }
const wheel = (on: Element, deltaY: number) => {
  const event = new WheelEvent("wheel", { deltaY, deltaMode: 1, bubbles: true, cancelable: true })
  on.dispatchEvent(event)
  return event.defaultPrevented
}

beforeEach(() => page.viewport(1000, 700))

test("the buttons go on by as many as are seen, and stop at the end", async () => {
  await render(<Documents />)
  await expect.element(place()).toHaveTextContent("1 to 3 of 10")
  await expect.element(previous()).toBeDisabled()
  await next().click()
  await expect.element(place()).toHaveTextContent("4 to 6 of 10")
  await expect.poll(isFirst("Document 4")).toBe(true)
  await next().click()
  await next().click()
  await expect.element(place()).toHaveTextContent("8 to 10 of 10")
  await expect.element(next()).toBeDisabled()
  await expect.element(next()).toHaveFocus()
  await expect.poll(isFirst("Document 8")).toBe(true)
})

test("a press right after the row has come to rest is not lost", async () => {
  await render(<Documents />)
  await expect.element(place()).toHaveTextContent("1 to 3 of 10")
  await next().click()
  await expect.poll(isFirst("Document 4")).toBe(true)
  const button = next().element() as HTMLElement
  // A slow computer: the row has not begun to move yet when the time after its last movement is over.
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] })
  list().element().dispatchEvent(new Event("scrollend"))
  button.click()
  vi.advanceTimersByTime(200)
  vi.useRealTimers()
  await new Promise((done) => setTimeout(done))
  button.click()
  await expect.element(place()).toHaveTextContent("8 to 10 of 10")
  await expect.poll(isFirst("Document 8")).toBe(true)
})

test("the arrow keys go one by one", async () => {
  await render(<Documents />)
  await expect.element(place()).toHaveTextContent("1 to 3 of 10")
  list().element().focus()
  await userEvent.keyboard("{ArrowRight}{ArrowRight}")
  await expect.element(place()).toHaveTextContent("3 to 5 of 10")
  await userEvent.keyboard("{End}")
  await expect.element(place()).toHaveTextContent("8 to 10 of 10")
  await userEvent.keyboard("{Home}{ArrowLeft}")
  await expect.element(place()).toHaveTextContent("1 to 3 of 10")
})

test("from right to left it begins on the right", async () => {
  await render(<Documents dir="rtl" />)
  await expect.poll(isFirst("Document 1", true)).toBe(true)
  list().element().focus()
  await userEvent.keyboard("{ArrowLeft}")
  await expect.element(place()).toHaveTextContent("2 to 4 of 10")
  await expect.poll(isFirst("Document 2", true)).toBe(true)
})

test("what is scrolled by a finger settles in place, and is said", async () => {
  await render(<Documents />)
  await expect.element(place()).toHaveTextContent("1 to 3 of 10")
  list().element().scrollBy({ left: 400, behavior: "smooth" })
  await expect.element(place()).toHaveTextContent("3 to 5 of 10")
  await expect.poll(isFirst("Document 3")).toBe(true)
})

test("a wheel turns it once the hand is there, and leaves the page alone otherwise", async () => {
  await render(<Documents />)
  await expect.element(place()).toHaveTextContent("1 to 3 of 10")
  const row = list().element()
  expect(wheel(row, 3)).toBe(false)
  await new Promise((done) => setTimeout(done, 300))
  row.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, movementX: 4 }))
  expect(wheel(row, 3)).toBe(true)
  expect(wheel(row, 3)).toBe(true)
  await expect.element(place()).toHaveTextContent("3 to 5 of 10")
  await new Promise((done) => setTimeout(done, 300))
  expect(wheel(row, -3)).toBe(true)
  expect(wheel(row, -3)).toBe(true)
  // The same turn of the wheel does not run on into the page. The next one does.
  expect(wheel(row, -3)).toBe(true)
  await new Promise((done) => setTimeout(done, 300))
  expect(wheel(row, -3)).toBe(false)
})

test("on a phone one is seen, with a piece of the next", async () => {
  await render(<Documents width={320} />)
  await expect.element(place()).toHaveTextContent("1 of 10")
  const second = page.getByRole("link", { name: "Document 2", exact: true }).element().getBoundingClientRect()
  expect(list().element().getBoundingClientRect().right).toBeGreaterThan(second.left + 20)
  await next().click()
  await expect.element(place()).toHaveTextContent("2 of 10")
})

test("where all have room there is nothing to turn, and none says so", async () => {
  const { rerender } = await render(<Documents many={0} />)
  await expect.element(page.getByText("No documents yet")).toBeVisible()
  await rerender(<Documents many={2} />)
  await expect.element(page.getByText("Document 2")).toBeVisible()
  await expect.poll(() => document.querySelector("[inert] button")).not.toBeNull()
  await rerender(<Documents many={10} />)
  await expect.element(place()).toHaveTextContent("1 to 3 of 10")
})

test.each(["light", "dark"] as const)("is accessible in %s", async (theme) => {
  setTheme(theme)
  await render(
    <main className="bg-background p-4 text-foreground">
      <Documents />
    </main>,
  )
  await expect.element(place()).toHaveTextContent("1 to 3 of 10")
  await settle()
  await expectNoAxeViolations(document.body)
})
