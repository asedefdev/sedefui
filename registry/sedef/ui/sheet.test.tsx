import { afterEach, beforeEach, expect, test } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Button } from "./button"
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./sheet"

const long = Array.from({ length: 100 }, (_, i) => <p key={i}>Line {i}</p>)
const open = async (props: Partial<React.ComponentProps<typeof SheetContent>> = {}) => {
  const screen = await render(
    <Sheet>
      <SheetTrigger render={<Button />}>Edit</SheetTrigger>
      <SheetContent closeLabel="Close" {...props}>
        <SheetHeader>
          <SheetTitle>Edit member</SheetTitle>
          <SheetDescription>Changes apply at once.</SheetDescription>
        </SheetHeader>
        <form>
          <SheetBody>{long}</SheetBody>
          <SheetFooter>
            <SheetClose render={<Button variant="outline" />}>Cancel</SheetClose>
            <Button>Save</Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>,
  )
  await screen.getByRole("button", { name: "Edit" }).click()
  await expect.element(page.getByRole("dialog", { name: "Edit member" })).toBeVisible()
  await settle()
  return page.getByRole("dialog").element().getBoundingClientRect()
}
beforeEach(() => page.viewport(1024, 768))
afterEach(() => {
  document.documentElement.dir = ""
})

test("floats at the end edge, almost full height", async () => {
  const box = await open()
  expect([box.right, box.top, box.height]).toEqual([1016, 8, 752])
  expect(box.width).toBeLessThan(600)
})
test("sits at the left edge in rtl, and side=start is the other edge", async () => {
  document.documentElement.dir = "rtl"
  expect((await open()).left).toBe(8)
})
test("side=start sits at the start edge", async () => {
  expect((await open({ side: "start" })).left).toBe(8)
})
test("side=bottom spans the bottom edge and leaves room above", async () => {
  const box = await open({ side: "bottom" })
  expect([box.left, box.right, box.bottom]).toEqual([8, 1016, 760])
  expect(box.top).toBeGreaterThan(0)
})
test("a form around body and footer keeps the footer in view on a small screen", async () => {
  await page.viewport(375, 667)
  await open()
  for (const name of ["Close", "Cancel", "Save"]) {
    const box = page.getByRole("button", { name, exact: true }).element().getBoundingClientRect()
    expect(box.top).toBeGreaterThanOrEqual(0)
    expect(box.bottom).toBeLessThanOrEqual(667)
  }
  const body = document.querySelector("[data-slot=sheet-body]")!
  expect(getComputedStyle(body).overflowY).toBe("auto")
  expect(body.scrollHeight).toBeGreaterThan(body.clientHeight)
})
test("Escape closes it and gives focus back", async () => {
  await open()
  await userEvent.keyboard("{Escape}")
  await expect.element(page.getByRole("dialog")).not.toBeInTheDocument()
  await expect.poll(() => document.activeElement?.textContent).toBe("Edit")
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  await open()
  await expectNoAxeViolations(document.body)
})
