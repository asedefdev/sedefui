import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Button } from "./button"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "./command"

const run = vi.fn()
type Entry = { value: string; label: string; shortcut?: string }
type Group = { value: string; items: Entry[] }
const groups: Group[] = [
  {
    value: "Pages",
    items: [
      { value: "home", label: "Ana sayfa" },
      { value: "prices", label: "Işık fiyatları" },
    ],
  },
  { value: "Actions", items: [{ value: "invite", label: "İnsan davet et", shortcut: "⌘I" }] },
]
const body = (
  <>
    <CommandInput aria-label="Search commands" placeholder="Type a command" />
    <CommandEmpty>No command found.</CommandEmpty>
    <CommandList>
      {(group: Group) => (
        <CommandGroup key={group.value} heading={group.value} items={group.items}>
          {(entry: Entry) => (
            <CommandItem key={entry.value} value={entry} onSelect={() => run(entry.value)}>
              {entry.label}
              {entry.shortcut && <CommandShortcut>{entry.shortcut}</CommandShortcut>}
            </CommandItem>
          )}
        </CommandGroup>
      )}
    </CommandList>
  </>
)
function Palette() {
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>Search</Button>
      <CommandDialog title="Commands" open={open} onOpenChange={setOpen} items={groups} locale="tr">
        {body}
      </CommandDialog>
    </>
  )
}
const input = () => page.getByRole("combobox", { name: "Search commands" })
const highlighted = () => document.querySelector("[data-slot=command-item][data-highlighted]")?.textContent
const openPalette = async () => {
  await page.getByRole("button", { name: "Search" }).click()
  await expect.element(page.getByRole("dialog", { name: "Commands" })).toBeVisible()
  await expect.poll(() => document.activeElement).toBe(input().element())
  await settle()
}

test("is named, focuses the input and runs the first match with Enter", async () => {
  run.mockClear()
  await render(<Palette />)
  await openPalette()
  await expect.poll(highlighted).toBe("Ana sayfa")
  await userEvent.keyboard("insan")
  await expect.poll(highlighted).toBe("İnsan davet et⌘I")
  await userEvent.keyboard("{Enter}")
  await expect.element(page.getByRole("dialog")).not.toBeInTheDocument()
  expect(run.mock.calls).toEqual([["invite"]])
})
test("moves with the arrow keys and runs on click", async () => {
  run.mockClear()
  await render(<Palette />)
  await openPalette()
  await userEvent.keyboard("{ArrowDown}")
  await expect.poll(highlighted).toBe("Işık fiyatları")
  await page.getByRole("option", { name: "Ana sayfa" }).click()
  await expect.element(page.getByRole("dialog")).not.toBeInTheDocument()
  expect(run.mock.calls).toEqual([["home"]])
})
test("starts empty when it is opened again", async () => {
  await render(<Palette />)
  await openPalette()
  await userEvent.keyboard("xyz")
  await expect.element(page.getByText("No command found.")).toBeVisible()
  await userEvent.keyboard("{Escape}")
  await expect.element(page.getByRole("dialog")).not.toBeInTheDocument()
  await openPalette()
  await expect.element(input()).toHaveValue("")
  expect(page.getByRole("option").elements()).toHaveLength(3)
})
test("an inline Command keeps the query after an item runs", async () => {
  run.mockClear()
  await render(
    <Command items={groups} locale="tr">
      {body}
    </Command>,
  )
  await input().fill("ana")
  await userEvent.keyboard("{Enter}")
  await expect.poll(() => run.mock.calls).toEqual([["home"]])
  await expect.element(input()).toHaveValue("ana")
})
test("groups are named and hidden when nothing in them matches", async () => {
  await render(
    <Command items={groups} locale="tr">
      {body}
    </Command>,
  )
  await expect.element(page.getByRole("group", { name: "Pages" })).toBeVisible()
  await input().fill("davet")
  await expect.element(page.getByRole("group", { name: "Pages" })).not.toBeInTheDocument()
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  await render(<Palette />)
  await openPalette()
  await expectNoAxeViolations(document.body)
})
