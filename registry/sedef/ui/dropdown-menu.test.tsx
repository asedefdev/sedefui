import * as React from "react"
import { DirectionProvider } from "@base-ui/react/direction-provider"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./alert-dialog"
import { Button } from "./button"
import { Dialog, DialogContent, DialogTitle } from "./dialog"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "./dropdown-menu"

const rename = vi.fn()
const example = (
  <DropdownMenu>
    <DropdownMenuTrigger render={<Button variant="outline" />}>Actions</DropdownMenuTrigger>
    <DropdownMenuContent>
      <DropdownMenuGroup>
        <DropdownMenuLabel>Page</DropdownMenuLabel>
        <DropdownMenuItem onClick={rename}>
          Rename<DropdownMenuShortcut>⌘R</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem disabled onClick={rename}>
          Move
        </DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Share</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem>Copy link</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuCheckboxItem defaultChecked>Show in menu</DropdownMenuCheckboxItem>
      <DropdownMenuRadioGroup defaultValue="draft">
        <DropdownMenuRadioItem value="draft">Draft</DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="live">Live</DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
      <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
)
const trigger = () => page.getByRole("button", { name: "Actions" })
const active = () => document.activeElement?.textContent
const openWithKeyboard = async () => {
  ;(trigger().element() as HTMLElement).focus()
  await userEvent.keyboard("{ArrowDown}")
  await expect.poll(active).toBe("Rename⌘R")
  await settle()
}

test("opens with ArrowDown, wraps, runs with Enter and gives focus back", async () => {
  rename.mockClear()
  await render(example)
  await openWithKeyboard()
  await userEvent.keyboard("{ArrowUp}")
  await expect.poll(active).toBe("Delete")
  await userEvent.keyboard("{ArrowDown}")
  await expect.poll(active).toBe("Rename⌘R")
  await userEvent.keyboard("{Enter}")
  expect(rename).toHaveBeenCalledTimes(1)
  await expect.element(page.getByRole("menu")).not.toBeInTheDocument()
  await expect.poll(() => document.activeElement).toBe(trigger().element())
})
test("a disabled item can be reached but does nothing", async () => {
  rename.mockClear()
  await render(example)
  await openWithKeyboard()
  await userEvent.keyboard("{ArrowDown}")
  await expect.poll(active).toBe("Move")
  await userEvent.keyboard("{Enter}")
  expect(rename).not.toHaveBeenCalled()
  await expect.element(page.getByRole("menu")).toBeVisible()
})
test.each([
  ["ltr", "{ArrowRight}", "{ArrowLeft}"],
  ["rtl", "{ArrowLeft}", "{ArrowRight}"],
] as const)("%s: arrow keys open and close a submenu", async (dir, into, out) => {
  await render(
    <DirectionProvider direction={dir}>
      <div dir={dir}>{example}</div>
    </DirectionProvider>,
  )
  await openWithKeyboard()
  await userEvent.keyboard("{ArrowDown}{ArrowDown}")
  await expect.poll(active).toBe("Share")
  await userEvent.keyboard(into)
  await expect.poll(active).toBe("Copy link")
  await userEvent.keyboard(out)
  await expect.poll(active).toBe("Share")
})
test("checkbox and radio items stay open and report their state", async () => {
  await render(example)
  await trigger().click()
  const checkbox = page.getByRole("menuitemcheckbox", { name: "Show in menu" })
  await expect.element(checkbox).toHaveAttribute("aria-checked", "true")
  await checkbox.click()
  await expect.element(checkbox).toHaveAttribute("aria-checked", "false")
  await page.getByRole("menuitemradio", { name: "Live" }).click()
  await expect.element(page.getByRole("menuitemradio", { name: "Live" })).toHaveAttribute("aria-checked", "true")
})
test("an item can be a link", async () => {
  await render(
    <DropdownMenu defaultOpen>
      <DropdownMenuTrigger>Go</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem render={<a href="#billing">Billing</a>} />
      </DropdownMenuContent>
    </DropdownMenu>,
  )
  const link = page.getByRole("menuitem", { name: "Billing" })
  expect(link.element().tagName).toBe("A")
  await link.click()
  expect(location.hash).toBe("#billing")
})
test("an item can open an AlertDialog, which gives focus back to the trigger", async () => {
  function Remove() {
    const [open, setOpen] = React.useState(false)
    return (
      <>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button />}>Actions</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem variant="destructive" onClick={() => setOpen(true)}>
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <AlertDialog open={open} onOpenChange={setOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete page?</AlertDialogTitle>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction>Delete page</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </>
    )
  }
  await render(<Remove />)
  ;(trigger().element() as HTMLElement).focus()
  await userEvent.keyboard("{ArrowDown}")
  await expect.poll(active).toBe("Delete")
  await userEvent.keyboard("{Enter}")
  await expect.poll(active).toBe("Cancel")
  await settle()
  await userEvent.keyboard("{Enter}")
  await expect.element(page.getByRole("alertdialog")).not.toBeInTheDocument()
  await expect.poll(() => document.activeElement).toBe(trigger().element())
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  await render(example)
  await trigger().click()
  await expect.element(page.getByRole("menu")).toBeVisible()
  await settle()
  await expectNoAxeViolations(document.body)
})

test("Escape inside a Dialog closes only the menu", async () => {
  await render(
    <Dialog defaultOpen>
      <DialogContent>
        <DialogTitle>Plan</DialogTitle>
        <DropdownMenu>
          <DropdownMenuTrigger>More</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Rename</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </DialogContent>
    </Dialog>,
  )
  await page.getByRole("button", { name: "More" }).click()
  await expect.element(page.getByRole("menu")).toBeVisible()
  await settle()
  await userEvent.keyboard("{Escape}")
  await expect.element(page.getByRole("menu")).not.toBeInTheDocument()
  await expect.element(page.getByRole("dialog", { name: "Plan" })).toBeVisible()
})
