import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { settle } from "@/registry/test/animations"
import { setTheme } from "@/registry/test/theme"
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "./context-menu"

const open = vi.fn()
const files = (
  <ContextMenu>
    <ContextMenuTrigger data-testid="area" className="h-40">
      Contract 2026
    </ContextMenuTrigger>
    <ContextMenuContent about="Contract 2026" note="2.1 MB">
      <ContextMenuItem onClick={open}>Open</ContextMenuItem>
      <ContextMenuItem disabled>Rename</ContextMenuItem>
      <ContextMenuSub>
        <ContextMenuSubTrigger>Move to</ContextMenuSubTrigger>
        <ContextMenuSubContent>
          <ContextMenuItem>Archive</ContextMenuItem>
        </ContextMenuSubContent>
      </ContextMenuSub>
    </ContextMenuContent>
  </ContextMenu>
)
const area = () => page.getByTestId("area")
const menu = () => page.getByRole("menu", { name: "Contract 2026" })

test("a right click opens it where the pointer is, and its first line names it", async () => {
  await render(files)
  await area().click({ button: "right", position: { x: 60, y: 30 } })
  await expect.element(menu()).toBeVisible()
  await expect.element(menu()).toMatchAriaInlineSnapshot(`
    - menu "Contract 2026":
      - paragraph: Contract 2026 2.1 MB
      - menuitem "Open"
      - menuitem "Rename" [disabled]
      - menuitem "Move to"
  `)
  await settle()
  const [at, box] = [area().element().getBoundingClientRect(), menu().element().getBoundingClientRect()]
  expect(Math.abs(box.left - at.left - 60)).toBeLessThan(12)
  expect(Math.abs(box.top - at.top - 30)).toBeLessThan(12)
})
test("the arrow keys go through it, Enter runs one, and it closes", async () => {
  open.mockClear()
  await render(files)
  await area().click({ button: "right" })
  await expect.element(menu()).toBeVisible()
  await userEvent.keyboard("{ArrowDown}")
  await expect.poll(() => document.activeElement?.textContent).toBe("Open")
  await userEvent.keyboard("{Enter}")
  expect(open).toHaveBeenCalledTimes(1)
  await expect.element(menu()).not.toBeInTheDocument()
})
test("a long press opens it, and a finger that moves on does not", async () => {
  await render(files)
  const element = area().element()
  const { left, top } = element.getBoundingClientRect()
  const touch = (type: string, x: number) =>
    element.dispatchEvent(
      new TouchEvent(type, {
        bubbles: true,
        cancelable: true,
        touches:
          type === "touchend"
            ? []
            : [new Touch({ identifier: 1, target: element, clientX: left + x, clientY: top + 20 })],
      }),
    )
  touch("touchstart", 20)
  touch("touchmove", 50)
  await new Promise((done) => setTimeout(done, 600))
  touch("touchend", 50)
  await expect.element(menu()).not.toBeInTheDocument()
  touch("touchstart", 20)
  await expect.element(menu()).toBeVisible()
  touch("touchend", 20)
  await expect.element(menu()).toBeVisible()
})
test("it takes the density of where it was opened", async () => {
  await render(<div data-density="compact">{files}</div>)
  await area().click({ button: "right" })
  await expect.element(menu()).toBeVisible()
  expect(menu().element().closest("[data-density]")!.getAttribute("data-density")).toBe("compact")
  await userEvent.keyboard("{Escape}")
  await expect.element(menu()).not.toBeInTheDocument()
  expect(area().element().hasAttribute("aria-controls")).toBe(false)
})
test("the app hears what lies under the pointer before it opens", async () => {
  const seen: string[] = []
  await render(
    <ContextMenu onOpenChange={(isOpen) => seen.push(`open ${isOpen}`)}>
      <ContextMenuTrigger onContextMenu={(event) => seen.push((event.target as HTMLElement).id)}>
        <p id="first">First</p>
        <p id="second">Second</p>
      </ContextMenuTrigger>
      <ContextMenuContent about="File">
        <ContextMenuItem>Open</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>,
  )
  await page.getByText("Second").click({ button: "right" })
  await expect.poll(() => seen).toEqual(["second", "open true"])
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  await render(<main>{files}</main>)
  await area().click({ button: "right" })
  await expect.element(menu()).toBeVisible()
  await settle()
  await expectNoAxeViolations(document.body)
})
