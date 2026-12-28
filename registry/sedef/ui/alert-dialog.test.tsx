import * as React from "react"
import { afterEach, expect, test, vi } from "vitest"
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
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./alert-dialog"
import { Button } from "./button"

const dialog = () => page.getByRole("alertdialog", { name: "Delete page?" })
const action = () => page.getByRole("button", { name: "Delete page" })
const open = async (onClick?: () => unknown) => {
  const screen = await render(
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="destructive" />}>Delete</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete page?</AlertDialogTitle>
          <AlertDialogDescription>Its 12 comments are deleted too.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onClick}>Delete page</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>,
  )
  await screen.getByRole("button", { name: "Delete" }).click()
  await expect.element(dialog()).toBeVisible()
  await settle()
}
const later = () => {
  let finish!: { resolve: () => void; reject: (reason: Error) => void }
  const promise = new Promise<void>((resolve, reject) => {
    finish = { resolve, reject }
  })
  return { promise, ...finish }
}
afterEach(() => page.viewport(1024, 768))

test.each([
  ["light", "solid"],
  ["light", "glass"],
  ["dark", "solid"],
  ["dark", "glass"],
] as const)("the action is the same full red in %s, %s", async (theme, material) => {
  setTheme(theme)
  document.documentElement.dataset.material = material
  try {
    await open()
    const { backgroundColor, color } = getComputedStyle(action().element())
    expect(backgroundColor).toMatch(/^oklch\(0\.51 0\.165 /)
    expect(color).toBe("rgb(255, 255, 255)")
  } finally {
    delete document.documentElement.dataset.material
    setTheme("light")
  }
})
test("is named and described, and focuses Cancel first", async () => {
  await open()
  await expect.element(dialog()).toHaveAccessibleDescription("Its 12 comments are deleted too.")
  await expect.poll(() => document.activeElement?.textContent).toBe("Cancel")
})
test("an outside click does not close it, Escape does", async () => {
  await open()
  await userEvent.click(document.querySelector("[data-slot=alert-dialog-overlay]")!, { position: { x: 5, y: 5 } })
  await expect.element(dialog()).toBeVisible()
  await userEvent.keyboard("{Escape}")
  await expect.element(dialog()).not.toBeInTheDocument()
})
test("a plain action runs and closes", async () => {
  const remove = vi.fn()
  await open(remove)
  await action().click()
  await expect.element(dialog()).not.toBeInTheDocument()
  expect(remove).toHaveBeenCalledTimes(1)
})
test("waits for a promise, is busy meanwhile and ignores a second click", async () => {
  const work = later()
  const remove = vi.fn(() => work.promise)
  await open(remove)
  await action().dblClick()
  await expect.element(action()).toHaveAttribute("aria-busy", "true")
  expect(remove).toHaveBeenCalledTimes(1)
  work.resolve()
  await expect.element(dialog()).not.toBeInTheDocument()
})
test("stays open when the promise is rejected, and can run again", async () => {
  const work = later()
  const seen = vi.fn()
  const listen = (event: PromiseRejectionEvent) => {
    seen(event.reason.message)
    event.preventDefault()
    event.stopImmediatePropagation()
  }
  window.addEventListener("unhandledrejection", listen, { capture: true })
  const remove = vi.fn(() => work.promise)
  await open(remove)
  await action().click()
  work.reject(new Error("offline"))
  await expect.element(action()).not.toHaveAttribute("aria-busy")
  await expect.element(dialog()).toBeVisible()
  // The error still reaches the app's error reporting.
  await expect.poll(() => seen.mock.calls).toEqual([["offline"]])
  remove.mockResolvedValueOnce(undefined)
  await action().click()
  await expect.element(dialog()).not.toBeInTheDocument()
  window.removeEventListener("unhandledrejection", listen, { capture: true })
})
test("a slow action does not close a dialog that was opened again", async () => {
  const work = later()
  await open(() => work.promise)
  await action().click()
  await userEvent.keyboard("{Escape}")
  await expect.element(dialog()).not.toBeInTheDocument()
  await page.getByRole("button", { name: "Delete" }).click()
  await expect.element(dialog()).toBeVisible()
  work.resolve()
  await new Promise((resolve) => setTimeout(resolve, 100))
  await expect.element(dialog()).toBeVisible()
})
test("fits a small screen", async () => {
  await page.viewport(320, 480)
  await open()
  const box = dialog().element().getBoundingClientRect()
  expect(box.left).toBeGreaterThanOrEqual(0)
  expect(box.right).toBeLessThanOrEqual(320)
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  await open()
  await expectNoAxeViolations(document.body)
})

test("finalFocus takes the focus when the opener is gone", async () => {
  function List() {
    const heading = React.useRef<HTMLHeadingElement>(null)
    const [there, setThere] = React.useState(true)
    return (
      <>
        <h1 ref={heading} tabIndex={-1}>
          Members
        </h1>
        <AlertDialog>
          {there && <AlertDialogTrigger>Remove</AlertDialogTrigger>}
          <AlertDialogContent finalFocus={heading}>
            <AlertDialogTitle>Remove Ada?</AlertDialogTitle>
            <AlertDialogAction onClick={() => setThere(false)}>Remove member</AlertDialogAction>
          </AlertDialogContent>
        </AlertDialog>
      </>
    )
  }
  await render(<List />)
  await page.getByRole("button", { name: "Remove" }).click()
  await page.getByRole("button", { name: "Remove member" }).click()
  await expect.poll(() => document.activeElement?.textContent).toBe("Members")
})
