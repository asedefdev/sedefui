import { expect, test } from "vitest"
import { page } from "vitest/browser"
import { render } from "vitest-browser-react"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Button } from "./button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "./empty"

const example = (
  <Empty>
    <EmptyHeader>
      <EmptyTitle render={<h1 />}>No members yet</EmptyTitle>
      <EmptyDescription>Invite people to edit pages together.</EmptyDescription>
    </EmptyHeader>
    <EmptyContent>
      <Button>Invite a member</Button>
    </EmptyContent>
  </Empty>
)

test("the title is a heading of the level the page needs", async () => {
  await render(example)
  await expect.element(page.getByRole("heading", { level: 1, name: "No members yet" })).toBeVisible()
})
test("its ornament is still and hidden from screen readers", async () => {
  const screen = await render(example)
  const ornament = screen.container.querySelector("svg")!
  expect(ornament.getAttribute("aria-hidden")).toBe("true")
  expect(ornament.getAnimations({ subtree: true })).toEqual([])
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  const screen = await render(example)
  await expectNoAxeViolations(screen.container)
})
