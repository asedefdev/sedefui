import { afterEach, expect, test } from "vitest"
import { page } from "vitest/browser"
import { render } from "vitest-browser-react"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "./breadcrumb"

const example = (
  <Breadcrumb aria-label="Breadcrumb">
    <BreadcrumbList>
      <BreadcrumbItem>
        <BreadcrumbLink href="/">Home</BreadcrumbLink>
      </BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem>
        <BreadcrumbEllipsis />
      </BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem>
        <BreadcrumbLink render={<a href="/pages" data-router="" />}>Pages</BreadcrumbLink>
      </BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem>
        <BreadcrumbPage>Pricing</BreadcrumbPage>
      </BreadcrumbItem>
    </BreadcrumbList>
  </Breadcrumb>
)
afterEach(() => {
  document.documentElement.dir = ""
})

test("the current crumb carries aria-current=page and is no link", async () => {
  await render(example)
  await expect.element(page.getByRole("navigation", { name: "Breadcrumb" })).toBeVisible()
  await expect.element(page.getByText("Pricing")).toHaveAttribute("aria-current", "page")
  expect(
    page
      .getByRole("link")
      .elements()
      .map((link) => link.textContent),
  ).toEqual(["Home", "Pages"])
})
test("a link can come from the router", async () => {
  await render(example)
  await expect.element(page.getByRole("link", { name: "Pages" })).toHaveAttribute("data-router")
  await expect.element(page.getByRole("link", { name: "Pages" })).toHaveAttribute("data-slot", "breadcrumb-link")
})
test("separators and ellipses are hidden from screen readers unless named", async () => {
  const screen = await render(example)
  expect(page.getByRole("listitem").elements()).toHaveLength(4)
  expect(
    screen.container.querySelector("[data-slot=breadcrumb-ellipsis]")!.closest("[aria-hidden=true]"),
  ).not.toBeNull()
  await screen.rerender(<BreadcrumbEllipsis aria-label="2 hidden levels" />)
  await expect.element(page.getByRole("img", { name: "2 hidden levels" })).toBeVisible()
})
test("arrows point the other way in rtl", async () => {
  document.documentElement.dir = "rtl"
  const screen = await render(example)
  expect(getComputedStyle(screen.container.querySelector("[data-slot=breadcrumb-separator] svg")!).rotate).toBe(
    "180deg",
  )
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  const screen = await render(example)
  await expectNoAxeViolations(screen.container)
})
