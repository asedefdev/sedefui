import * as React from "react"
import { expect, test } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { settle } from "@/registry/test/animations"
import { setTheme } from "@/registry/test/theme"
import { ScrollArea, type ScrollAreaProps } from "./scroll-area"

const area = (props: Partial<ScrollAreaProps> = {}, count = 100) => (
  <main className="w-80">
    <ScrollArea label="Payments" className="h-60" {...props}>
      {Array.from({ length: count }, (_, index) => (
        <p key={index} className="h-10">{`Payment ${index}`}</p>
      ))}
    </ScrollArea>
  </main>
)
const region = () => page.getByRole("region", { name: "Payments" })
const place = () => document.querySelector("[data-slot=scroll-area-place]")

test("it has a name, and the keyboard scrolls it", async () => {
  await render(area())
  await userEvent.keyboard("{Tab}")
  expect(document.activeElement).toBe(region().element())
  await userEvent.keyboard("{End}")
  await expect.poll(() => region().element().scrollTop).toBeGreaterThan(3000)
})
test("the bar says where the view is, also when the list has changed", async () => {
  const screen = await render(area({ place: (top) => `Row ${Math.round(top / 40)}` }))
  await expect.poll(() => place()?.textContent).toBe("Row 0")
  region().element().scrollTop = 800
  await expect.poll(() => place()?.textContent).toBe("Row 20")
  await screen.rerender(area({ place: (top) => `Line ${Math.round(top / 40)}` }))
  await expect.poll(() => place()?.textContent).toBe("Line 20")
})
test("a mark goes to its place and puts it in the middle", async () => {
  await render(area({ marks: [{ id: "a", at: 0.505, label: "Payment 50, disputed" }] }))
  await page.getByRole("button", { name: "Payment 50, disputed" }).click()
  await expect.poll(() => region().element().scrollTop).toBe(0.505 * 4000 - 120)
  await expect.element(page.getByText("Payment 50", { exact: true })).toBeInViewport()
})
test("a short list has no bar and says nothing about a place", async () => {
  await render(area({ place: () => "Row" }, 2))
  await expect.element(region()).toBeVisible()
  expect(place()).toBeNull()
})
test("a long line is cut, and only something really wide scrolls to the side", async () => {
  const wide = (inner: React.ReactNode) => (
    <div className="w-60">
      <ScrollArea label="Payments">{inner}</ScrollArea>
    </div>
  )
  const screen = await render(
    wide(
      <p className="flex">
        <span className="min-w-0 truncate">A line that is a good deal longer than the area it stands in</span>
      </p>,
    ),
  )
  const width = () => region().element().scrollWidth - region().element().clientWidth
  await expect.element(region()).toBeVisible()
  expect(width()).toBe(0)
  await screen.rerender(wide(<div className="h-10 w-100" />))
  expect(width()).toBe(160)
})
test("the app can reach what scrolls", async () => {
  const view = React.createRef<HTMLDivElement>()
  await render(area({ viewportRef: view }))
  expect(view.current).toBe(region().element())
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  await render(
    area({
      place: () => "November",
      marks: [
        { id: "a", at: 0.2, label: "One" },
        { id: "b", at: 0.7, label: "Two" },
      ],
    }),
  )
  await settle()
  await expectNoAxeViolations(document.body)
})
