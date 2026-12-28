import { TrashIcon } from "@/registry/sedef/lib/more-icons"
import { expect, test } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Button } from "./button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip"

const example = (
  <TooltipProvider delay={0}>
    <div className="p-20">
      <Tooltip>
        <TooltipTrigger render={<Button variant="ghost" size="icon" aria-label="Delete page" />}>
          <TrashIcon />
        </TooltipTrigger>
        <TooltipContent>Moves it to the trash</TooltipContent>
      </Tooltip>
    </div>
  </TooltipProvider>
)
const hint = () => page.getByText("Moves it to the trash")

test("opens on hover and closes on leave", async () => {
  const screen = await render(example)
  await screen.getByRole("button").hover()
  await expect.element(hint()).toBeVisible()
  await userEvent.unhover(screen.getByRole("button"))
  await expect.element(hint()).not.toBeInTheDocument()
})
test("opens on keyboard focus and closes on Escape", async () => {
  await render(example)
  await userEvent.tab()
  await expect.element(hint()).toBeVisible()
  await userEvent.keyboard("{Escape}")
  await expect.element(hint()).not.toBeInTheDocument()
})
test("describes the trigger, whose name stays its own", async () => {
  const screen = await render(example)
  await userEvent.tab()
  await expect.element(hint()).toBeVisible()
  await expect
    .element(screen.getByRole("button", { name: "Delete page" }))
    .toHaveAccessibleDescription("Moves it to the trash")
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  await render(example)
  await userEvent.tab()
  await expect.element(hint()).toBeVisible()
  await settle()
  await expectNoAxeViolations(document.body)
})
