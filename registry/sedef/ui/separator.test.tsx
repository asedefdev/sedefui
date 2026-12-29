import { expect, test } from "vitest"
import { page } from "vitest/browser"
import { render } from "vitest-browser-react"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { settle } from "@/registry/test/animations"
import { setTheme } from "@/registry/test/theme"
import { Separator, SeparatorRow } from "./separator"

test("its words are its name, and without words it has none", async () => {
  await render(
    <>
      <Separator>New since 09:40</Separator>
      <Separator orientation="vertical" />
    </>,
  )
  await expect.element(page.getByRole("separator", { name: "New since 09:40" })).toBeVisible()
  const [, second] = page.getByRole("separator").elements()
  expect(second!.getAttribute("aria-orientation")).toBe("vertical")
  expect(second!.hasAttribute("aria-labelledby")).toBe(false)
})
test("long words take a second line and leave room for the line", async () => {
  await render(
    <div className="w-40">
      <Separator>All that was added since you were here on Monday morning</Separator>
    </div>,
  )
  const separator = page.getByRole("separator").element()
  expect(separator.scrollWidth).toBe(160)
  expect((separator.lastElementChild as HTMLElement).offsetWidth).toBeGreaterThanOrEqual(16)
})
test.each(["ltr", "rtl"])("%s: no separator can be seen at the start of a line", async (dir) => {
  await render(
    <div dir={dir} className="w-44">
      <SeparatorRow data-testid="row">
        <span>INV-20931</span>
        {null}
        <span>30 days</span>
        <span>Lena Vogt</span>
        <span>Hamburg</span>
      </SeparatorRow>
    </div>,
  )
  const row = page.getByTestId("row").element()
  const box = row.getBoundingClientRect()
  const seen = [...row.querySelectorAll("[role=separator]")]
    .map((one) => one.getBoundingClientRect())
    .filter(({ left, right }) => right > box.left - 4 && left < box.right + 4)
  const tops = new Set(
    [...row.querySelectorAll("[role=separator]")].map((one) => Math.round(one.getBoundingClientRect().top)),
  )
  expect(tops.size).toBeGreaterThan(1)
  expect(seen).toHaveLength(4 - tops.size)
  // A reader hears the facts and not the lines between them.
  await expect.element(page.getByRole("separator")).not.toBeInTheDocument()
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  await render(
    <main>
      <Separator strong>New</Separator>
      <Separator>Read</Separator>
      <SeparatorRow>
        <span>One</span>
        <span>Two</span>
      </SeparatorRow>
    </main>,
  )
  await settle()
  await expectNoAxeViolations(document.body)
})
