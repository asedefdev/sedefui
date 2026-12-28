import { enUS } from "react-day-picker/locale"
import * as React from "react"
import { beforeEach, expect, test } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { height, opener, testPanels } from "@/registry/test/panels"
import { AlertDialog, AlertDialogContent, AlertDialogTitle, AlertDialogTrigger } from "./ui/alert-dialog"
import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList } from "./ui/combobox"
import { DatePicker } from "./ui/date-picker"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "./ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./ui/dropdown-menu"
import { MonthPicker } from "./ui/month-picker"
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "./ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "./ui/sheet"
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip"

beforeEach(() => {
  delete document.documentElement.dataset.density
})

/** What opens stands at the end of the page, outside the part of the screen it belongs to. */
const panels: Record<string, [slot: string, element: React.ReactElement]> = {
  Popover: [
    "popover-content",
    <Popover>
      <PopoverTrigger>Open</PopoverTrigger>
      <PopoverContent>
        <PopoverTitle>Title</PopoverTitle>
      </PopoverContent>
    </Popover>,
  ],
  Dialog: [
    "dialog-content",
    <Dialog>
      <DialogTrigger>Open</DialogTrigger>
      <DialogContent>
        <DialogTitle>Title</DialogTitle>
      </DialogContent>
    </Dialog>,
  ],
  AlertDialog: [
    "alert-dialog-content",
    <AlertDialog>
      <AlertDialogTrigger>Open</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>Title</AlertDialogTitle>
      </AlertDialogContent>
    </AlertDialog>,
  ],
  Sheet: [
    "sheet-content",
    <Sheet>
      <SheetTrigger>Open</SheetTrigger>
      <SheetContent>
        <SheetTitle>Title</SheetTitle>
      </SheetContent>
    </Sheet>,
  ],
  DropdownMenu: [
    "dropdown-menu-content",
    <DropdownMenu>
      <DropdownMenuTrigger>Open</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>Item</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>,
  ],
  Select: [
    "select-content",
    <Select items={{ a: "A" }} defaultValue="a">
      <SelectTrigger aria-label="Open">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="a">A</SelectItem>
      </SelectContent>
    </Select>,
  ],
  Combobox: [
    "combobox-content",
    <Combobox items={["A"]}>
      <ComboboxInput aria-label="City" triggerLabel="Open" />
      <ComboboxContent>
        <ComboboxList>
          {(one: string) => (
            <ComboboxItem key={one} value={one}>
              {one}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>,
  ],
  DatePicker: ["date-picker-content", <DatePicker aria-label="Open" placeholder="Open" locale={enUS} />],
  MonthPicker: [
    "month-picker-content",
    <MonthPicker aria-label="Open" placeholder="Open" locale="en" previousLabel="Before" nextLabel="After" />,
  ],
}
testPanels(panels)
test("a tooltip follows its trigger, not what has the focus", async () => {
  await render(
    <main>
      <div data-density="comfortable">
        <button autoFocus>Focus</button>
      </div>
      <div data-density="compact">
        <Tooltip>
          <TooltipTrigger>Hover</TooltipTrigger>
          <TooltipContent>Hint</TooltipContent>
        </Tooltip>
      </div>
    </main>,
  )
  await page.getByRole("button", { name: "Hover" }).hover()
  await expect.element(page.getByRole("tooltip")).toBeVisible()
  expect(height("tooltip-content")).toBe("28px")
})
test("a panel in a panel follows, too, and a density on the content comes first", async () => {
  await render(
    <main data-density="compact">
      <Dialog>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent>
          <DialogTitle>Title</DialogTitle>
          <Popover>
            <PopoverTrigger>More</PopoverTrigger>
            <PopoverContent>Text</PopoverContent>
          </Popover>
        </DialogContent>
      </Dialog>
      <Popover>
        <PopoverTrigger>Roomy</PopoverTrigger>
        <PopoverContent data-density="comfortable">Text</PopoverContent>
      </Popover>
    </main>,
  )
  await page.getByRole("button", { name: "Open" }).click()
  await page.getByRole("button", { name: "More" }).click()
  await settle()
  expect(height("popover-content")).toBe("28px")
  await userEvent.keyboard("{Escape}")
  await settle()
  await userEvent.keyboard("{Escape}")
  await settle()
  await page.getByRole("button", { name: "Roomy" }).click()
  await settle()
  expect(height("popover-content")).toBe("44px")
})
test("without a density around it, a panel keeps following the page", async () => {
  await render(<main>{panels.Popover![1]}</main>)
  await opener().click()
  await settle()
  expect(height("popover-content")).toBe("36px")
  document.documentElement.dataset.density = "compact"
  await expect.poll(() => height("popover-content")).toBe("28px")
  delete document.documentElement.dataset.density
})
