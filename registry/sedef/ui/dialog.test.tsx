import * as React from "react"
import { afterEach, expect, test } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { Button } from "./button"
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog"
import { Field, FieldLabel } from "./field"
import { Input } from "./input"

function Example({ closeLabel, body = <p>Body</p> }: { closeLabel?: string; body?: React.ReactNode }) {
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>Invite</DialogTrigger>
      <DialogContent closeLabel={closeLabel}>
        <DialogHeader>
          <DialogTitle>Invite member</DialogTitle>
          <DialogDescription>They get an email.</DialogDescription>
        </DialogHeader>
        <DialogBody>{body}</DialogBody>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <Button>Send</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
const open = async (element: React.ReactElement) => {
  const screen = await render(element)
  await screen.getByRole("button", { name: "Invite" }).click()
  await expect.element(page.getByRole("dialog")).toBeVisible()
  // Wait for the opening animation: axe and layout checks need the final state.
  await Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => {})))
  return screen
}
const popup = () => page.getByRole("dialog").element() as HTMLElement
const scroller = () => document.querySelector("[data-slot=dialog-body]") as HTMLElement
const longText = Array.from({ length: 100 }, (_, i) => <p key={i}>Paragraph {i}</p>)

afterEach(() => page.viewport(1024, 768))

test("is named by its title and described by its description", async () => {
  await open(<Example />)
  const dialog = page.getByRole("dialog", { name: "Invite member" })
  await expect.element(dialog).toHaveAccessibleDescription("They get an email.")
})
test("moves focus inside on open and back to the trigger on Escape", async () => {
  const screen = await open(<Example />)
  await expect.poll(() => popup().contains(document.activeElement)).toBe(true)
  await userEvent.keyboard("{Escape}")
  await expect.element(page.getByRole("dialog")).not.toBeInTheDocument()
  await expect.poll(() => document.activeElement).toBe(screen.getByRole("button", { name: "Invite" }).element())
})
test("focuses the first form control, not the scroll area", async () => {
  await open(
    <Example
      body={
        <Field>
          <FieldLabel>Email</FieldLabel>
          <Input />
        </Field>
      }
    />,
  )
  await expect.poll(() => document.activeElement).toBe(page.getByRole("textbox", { name: "Email" }).element())
})
test("keeps Tab inside the open dialog", async () => {
  await open(<Example closeLabel="Close" />)
  for (let i = 0; i < 6; i++) {
    await userEvent.tab()
    expect(popup().contains(document.activeElement)).toBe(true)
  }
})
test("renders a close button named by closeLabel", async () => {
  await open(<Example closeLabel="Kapat" />)
  await page.getByRole("button", { name: "Kapat" }).click()
  await expect.element(page.getByRole("dialog")).not.toBeInTheDocument()
})
test("renders no close button without closeLabel", async () => {
  await open(<Example />)
  expect(
    page
      .getByRole("dialog")
      .getByRole("button")
      .elements()
      .map((b) => b.textContent),
  ).toEqual(["Cancel", "Send"])
})
test("scrolls long content inside a small screen", async () => {
  await page.viewport(375, 667)
  await open(<Example closeLabel="Close" body={longText} />)
  const box = popup().getBoundingClientRect()
  expect(box.height).toBeLessThanOrEqual(667)
  expect(box.left).toBeGreaterThanOrEqual(0)
  expect(box.right).toBeLessThanOrEqual(375)
  expect(scroller().scrollHeight).toBeGreaterThan(scroller().clientHeight)
  for (const name of ["Close", "Cancel", "Send"]) {
    const button = page.getByRole("button", { name, exact: true }).element().getBoundingClientRect()
    expect(button.top).toBeGreaterThanOrEqual(0)
    expect(button.bottom).toBeLessThanOrEqual(667)
  }
})
test.each([
  [
    "a form around body and footer",
    <form key="f">
      <DialogBody>{longText}</DialogBody>
      <DialogFooter>
        <Button>Send</Button>
      </DialogFooter>
    </form>,
  ],
  [
    "no DialogBody",
    <React.Fragment key="n">
      {longText}
      <DialogFooter>
        <Button>Send</Button>
      </DialogFooter>
    </React.Fragment>,
  ],
  [
    "a plain element around everything",
    <div key="d">
      <DialogBody>{longText}</DialogBody>
      <DialogFooter>
        <Button>Send</Button>
      </DialogFooter>
    </div>,
  ],
])("the last action stays reachable on a small screen with %s", async (_, content) => {
  await page.viewport(375, 667)
  await open(
    <Dialog>
      <DialogTrigger render={<Button />}>Invite</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite member</DialogTitle>
        </DialogHeader>
        {content}
      </DialogContent>
    </Dialog>,
  )
  // Code can scroll a clipped box, people cannot.
  if (popup().scrollHeight > popup().clientHeight) expect(getComputedStyle(popup()).overflowY).toBe("auto")
  popup().scrollTo(0, popup().scrollHeight)
  const box = page.getByRole("button", { name: "Send" }).element().getBoundingClientRect()
  expect(box.bottom).toBeLessThanOrEqual(popup().getBoundingClientRect().bottom)
})
test("a form around body and footer keeps the footer in view without scrolling", async () => {
  await page.viewport(375, 667)
  await open(
    <Dialog>
      <DialogTrigger render={<Button />}>Invite</DialogTrigger>
      <DialogContent>
        <DialogTitle>Invite member</DialogTitle>
        <form>
          <DialogBody>{longText}</DialogBody>
          <DialogFooter>
            <Button>Send</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>,
  )
  expect(page.getByRole("button", { name: "Send" }).element().getBoundingClientRect().bottom).toBeLessThanOrEqual(667)
  expect(scroller().scrollHeight).toBeGreaterThan(scroller().clientHeight)
})
test("comes a short way from what opened it", async () => {
  await render(
    <div className="fixed start-4 top-4">
      <Example />
    </div>,
  )
  await page.getByRole("button", { name: "Invite" }).click()
  const way = (axis: string) => parseFloat(popup().style.getPropertyValue(`--tw-enter-translate-${axis}`))
  for (const axis of ["x", "y"]) {
    expect(way(axis)).toBeLessThan(0)
    expect(way(axis)).toBeGreaterThanOrEqual(-56)
  }
})
test("its actions share the width, and each gets a line when they do not fit", async () => {
  await page.viewport(320, 667)
  const answers = (first: string) => (
    <Dialog open>
      <DialogContent>
        <DialogTitle>Leave?</DialogTitle>
        <DialogFooter>
          <Button variant="outline">{first}</Button>
          <Button>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
  const screen = await render(answers("Cancel"))
  const boxes = () =>
    [...document.querySelectorAll("[data-slot=dialog-footer] > *")].map((one) => one.getBoundingClientRect())
  expect(boxes()[0]!.width).toBeCloseTo(boxes()[1]!.width, 0)
  expect(boxes()[0]!.top).toBe(boxes()[1]!.top)
  await screen.rerender(answers("Go on without saving anything"))
  expect(boxes()[1]!.top).toBeGreaterThanOrEqual(boxes()[0]!.bottom)
  expect(boxes()[1]!.right).toBeLessThanOrEqual(320)
  expect(boxes()[0]!.height).toBeCloseTo(boxes()[1]!.height, 0)
  await screen.rerender(answers("Go on without saving anything that you have written here today"))
  expect(boxes()[0]!.height).toBeGreaterThan(boxes()[1]!.height)
  expect(boxes()[0]!.right).toBeLessThanOrEqual(320)
})
test("lets the keyboard reach and scroll long text", async () => {
  await page.viewport(375, 667)
  await open(<Example body={longText} />)
  await expect.poll(() => scroller().tabIndex).toBe(0)
  scroller().focus()
  await userEvent.keyboard("{PageDown}")
  await expect.poll(() => scroller().scrollTop).toBeGreaterThan(0)
})
test("does not add a tab stop when nothing scrolls", async () => {
  await open(<Example />)
  expect(scroller().tabIndex).toBe(-1)
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  document.documentElement.classList.toggle("dark", theme === "dark")
  await open(<Example closeLabel="Close" />)
  await expectNoAxeViolations(document.body)
})
