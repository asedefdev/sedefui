import { afterEach, expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationTrack,
} from "./pagination"

const example = (
  <Pagination aria-label="Members">
    <PaginationContent>
      <PaginationItem>
        <PaginationPrevious>Previous</PaginationPrevious>
      </PaginationItem>
      <PaginationItem>
        <PaginationLink href="?page=1" isActive aria-label="Page 1">
          1
        </PaginationLink>
      </PaginationItem>
      <PaginationItem>
        <PaginationLink render={<a href="?page=2" data-router="" />} aria-label="Page 2">
          2
        </PaginationLink>
      </PaginationItem>
      <PaginationItem>
        <PaginationEllipsis />
      </PaginationItem>
      <PaginationItem>
        <PaginationNext href="?page=2">Next</PaginationNext>
      </PaginationItem>
    </PaginationContent>
  </Pagination>
)
afterEach(async () => {
  document.documentElement.dir = ""
  await page.viewport(1024, 768)
})

test("the current page carries aria-current=page", async () => {
  await render(example)
  await expect.element(page.getByRole("navigation", { name: "Members" })).toBeVisible()
  await expect.element(page.getByRole("link", { name: "Page 1" })).toHaveAttribute("aria-current", "page")
  await expect.element(page.getByRole("link", { name: "Page 2" })).not.toHaveAttribute("aria-current")
  await expect.element(page.getByRole("link", { name: "Page 2" })).toHaveAttribute("data-router")
})
test("without a target, a link is shown as disabled and leaves the tab order", async () => {
  await render(example)
  const previous = page.getByRole("link", { name: "Previous" })
  await expect.element(previous).toHaveAttribute("aria-disabled", "true")
  ;(previous.element() as HTMLElement).focus()
  expect(document.activeElement).toBe(document.body)
  await expect.element(page.getByRole("link", { name: "Next" })).not.toHaveAttribute("aria-disabled")
})
test("ellipses are hidden from screen readers unless named", async () => {
  const screen = await render(example)
  expect(screen.container.querySelector("[data-slot=pagination-ellipsis]")!.getAttribute("aria-hidden")).toBe("true")
  await screen.rerender(<PaginationEllipsis aria-label="Pages 3 to 8" />)
  await expect.element(page.getByRole("img", { name: "Pages 3 to 8" })).toBeVisible()
})
test("arrows point the other way in rtl", async () => {
  document.documentElement.dir = "rtl"
  const screen = await render(example)
  const arrows = [...screen.container.querySelectorAll("a svg")]
  expect(arrows.map((arrow) => getComputedStyle(arrow).rotate)).toEqual(["180deg", "180deg"])
})
test("on a phone the arrows stand alone, and keep their names", async () => {
  const words = () =>
    [...document.querySelectorAll<HTMLElement>("[data-slot=pagination-word]")].map((word) => word.offsetWidth > 1)
  await page.viewport(800, 600)
  await render(
    <Pagination aria-label="Members">
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href="#1">Previous</PaginationPrevious>
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href="#3">Next</PaginationNext>
        </PaginationItem>
      </PaginationContent>
    </Pagination>,
  )
  expect(words()).toEqual([true, true])
  await page.viewport(375, 600)
  expect(words()).toEqual([false, false])
  await expect.element(page.getByRole("link", { name: "Previous" })).toBeVisible()
  await expect.element(page.getByRole("link", { name: "Next" })).toBeVisible()
  await page.viewport(800, 600)
})
test("wraps on a small screen", async () => {
  await page.viewport(320, 600)
  await render(example)
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320)
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  const screen = await render(example)
  await expectNoAxeViolations(screen.container)
})

test("with only onClick, a page is a working button", async () => {
  const go = vi.fn()
  await render(
    <PaginationLink onClick={go} isActive aria-label="Page 2">
      2
    </PaginationLink>,
  )
  const button = page.getByRole("button", { name: "Page 2" })
  await button.click()
  expect(go).toHaveBeenCalledOnce()
  await expect.element(button).toHaveAttribute("aria-current", "page")
  await expect.element(button).toHaveAttribute("type", "button")
})

test("the plate lies under the current page, and goes along to the next", async () => {
  const pages = (now: number) => (
    <Pagination aria-label="Members">
      <PaginationContent>
        {[1, 2, 3].map((one) => (
          <PaginationItem key={one}>
            <PaginationLink href={`#${one}`} isActive={one === now} aria-label={`Page ${one}`}>
              {one}
            </PaginationLink>
          </PaginationItem>
        ))}
      </PaginationContent>
    </Pagination>
  )
  const screen = await render(pages(1))
  const off = (now: number) =>
    Math.abs(
      document.querySelector("[data-under]")!.getBoundingClientRect().left -
        page
          .getByRole("link", { name: `Page ${now}` })
          .element()
          .getBoundingClientRect().left,
    )
  expect(off(1)).toBeLessThan(1)
  await screen.rerender(pages(3))
  await settle()
  expect(off(3)).toBeLessThan(1)
})
test("the plate stays right when the page turns to a language that is read the other way", async () => {
  await render(
    <Pagination aria-label="Members">
      <PaginationContent>
        {[1, 2, 3].map((one) => (
          <PaginationItem key={one}>
            <PaginationLink href={`#${one}`} isActive={one === 1} aria-label={`Page ${one}`}>
              {one}
            </PaginationLink>
          </PaginationItem>
        ))}
      </PaginationContent>
    </Pagination>,
  )
  document.documentElement.dir = "rtl"
  const [plate, link] = [
    document.querySelector("[data-under]")!,
    page.getByRole("link", { name: "Page 1" }).element(),
  ].map((one) => one.getBoundingClientRect())
  expect(Math.abs(plate!.right - link!.right)).toBeLessThan(1)
})

const track = (props: Partial<React.ComponentProps<typeof PaginationTrack>> = {}) => (
  <div style={{ width: 500 }}>
    <PaginationTrack aria-label="Page" page={3} total={84} onPageChange={() => {}} {...props} />
  </div>
)
const slider = () => page.getByRole("slider", { name: "Page" })
test("many pages: keys turn one page, ten pages, and go to both ends", async () => {
  const go = vi.fn()
  await render(track({ onPageChange: go }))
  ;(slider().element() as HTMLElement).focus()
  await userEvent.keyboard("{ArrowRight}{ArrowLeft}{PageUp}{PageDown}{End}{Home}")
  expect(go.mock.calls.flat()).toEqual([4, 2, 13, 1, 84, 1])
  await expect.element(slider()).toHaveAttribute("aria-valuetext", "3 / 84")
})
test.each([
  [4, ["2", "3", "4"]],
  [20, ["5", "10", "15", "20"]],
  [84, ["20", "40", "60", "80"]],
])("many pages: of %d, round ones are named along the way", async (total, named) => {
  await render(track({ total, page: 1 }))
  const marks = [...document.querySelectorAll('[data-slot="pagination-track"] span[aria-hidden]')]
  expect(marks.map((one) => one.textContent).filter((one) => one && one !== "1")).toEqual(named)
})
test("many pages: in rtl the left arrow goes on", async () => {
  document.documentElement.dir = "rtl"
  const go = vi.fn()
  await render(track({ onPageChange: go }))
  ;(slider().element() as HTMLElement).focus()
  await userEvent.keyboard("{ArrowLeft}")
  expect(go.mock.calls.flat()).toEqual([4])
})
test("many pages: while it is pulled the number follows, and only the page it is let go on is loaded", async () => {
  const go = vi.fn()
  await render(track({ onPageChange: go }))
  const box = slider().element().getBoundingClientRect()
  const send = (type: string, share: number) =>
    slider()
      .element()
      .dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          pointerId: 1,
          button: 0,
          buttons: 1,
          movementX: 5,
          clientX: box.left + box.width * share,
        }),
      )
  const element = slider().element() as HTMLElement
  Object.assign(element, { setPointerCapture: () => {} })
  send("pointerdown", 0.1)
  send("pointermove", 0.3)
  send("pointermove", 0.5)
  await expect.poll(() => Number(slider().element().getAttribute("aria-valuenow"))).toBeGreaterThanOrEqual(42)
  expect(go).not.toHaveBeenCalled()
  send("pointerup", 0.5)
  await expect.poll(() => go.mock.calls.length).toBe(1)
  expect(go.mock.calls[0]![0]).toBeGreaterThanOrEqual(42)
})
test("many pages: has no axe violations", async () => {
  const screen = await render(track())
  await expectNoAxeViolations(screen.container)
})
