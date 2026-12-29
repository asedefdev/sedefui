import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { fileLabels } from "../../../examples/file-list"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { settle } from "@/registry/test/animations"
import { setTheme } from "@/registry/test/theme"
import { FileList, type FileListProps, type ListedFile } from "./file-list"

const labels = fileLabels("en")
const version = (number: number) => ({ number, by: `Person ${number}`, when: `${number} Nov`, size: `${number} MB` })
const files: ListedFile[] = [
  {
    id: "a",
    name: "Invoice.pdf",
    versions: [version(1), version(2)],
    read: [{ field: "Amount", value: "€12", line: 2, from: 0, to: 0.4 }],
  },
  { id: "b", name: "Contract.pdf", versions: [1, 2, 3, 4, 5, 6].map(version) },
  { id: "c", name: "Photo.jpg", versions: [version(1)], pending: true },
]
function Files(props: Partial<FileListProps>) {
  const [open, setOpen] = React.useState("a")
  return (
    <main data-open={open}>
      <FileList
        label="Documents"
        files={files}
        value={open}
        onValueChange={setOpen}
        locale="en-GB"
        labels={labels}
        {...props}
      />
    </main>
  )
}
const open = () => document.querySelector("main")!.dataset.open
const file = (name: RegExp) => page.getByRole("button", { name })
const text = () => document.querySelector("main")!.textContent
const drop = (on: Element) => {
  const dataTransfer = new DataTransfer()
  const given = new File(["x"], "New.pdf")
  dataTransfer.items.add(given)
  const over = new DragEvent("dragover", { dataTransfer, bubbles: true, cancelable: true })
  on.dispatchEvent(over)
  on.dispatchEvent(new DragEvent("drop", { dataTransfer, bubbles: true, cancelable: true }))
  return over.defaultPrevented
}

test("a press chooses a document and shows what was read from it", async () => {
  await render(<Files />)
  await expect.poll(text).toContain("Amount")
  await file(/Contract/).click()
  await expect.poll(open).toBe("b")
  await expect.poll(text).toContain(labels.none)
})
test("the arrow keys go from document to document", async () => {
  await render(<Files />)
  ;(file(/Invoice/).element() as HTMLElement).focus()
  await userEvent.keyboard("{ArrowDown}")
  expect(document.activeElement).toBe(file(/Contract/).element())
})
test("an older version says that the fields were not read from it", async () => {
  const show = vi.fn()
  await render(<Files onOpen={show} />)
  await page.getByRole("radio", { name: "Version 1" }).click()
  await expect.poll(text).toContain("read from version 2")
  await page.getByRole("button", { name: labels.open! }).click()
  expect(show).toHaveBeenCalledWith("a", 1)
  await file(/Contract/).click()
  await expect.poll(text).not.toContain("read from version 2")
})
test("many versions are chosen from a menu", async () => {
  await render(<Files />)
  await file(/Contract/).click()
  await page.getByRole("button", { name: `${labels.versions}: Version 6` }).click()
  await page.getByRole("menuitem", { name: /Version 2/ }).click()
  await expect.poll(text).toContain("read from version 6")
})
test("a file that is dropped on a document goes to the app, unless one is on its way", async () => {
  const add = vi.fn()
  await render(<Files onAdd={add} />)
  expect(drop(file(/Contract/).element())).toBe(true)
  expect(add).toHaveBeenCalledTimes(1)
  expect(add.mock.calls[0]![0]).toBe("b")
  expect((add.mock.calls[0]![1] as File).name).toBe("New.pdf")
  await expect.poll(open).toBe("b")
  expect(drop(file(/Photo/).element())).toBe(false)
  expect(add).toHaveBeenCalledTimes(1)
})
test("the button does what a drop does, and is not there when nothing can be added", async () => {
  const add = vi.fn()
  const { unmount } = await render(<Files onAdd={add} />)
  await userEvent.upload(document.querySelector("input[type=file]")!, new File(["x"], "New.pdf"))
  await expect.poll(() => add.mock.calls.length).toBe(1)
  expect(add.mock.calls[0]![0]).toBe("a")
  await unmount()
  await render(<Files />)
  expect(document.querySelector("input[type=file]")).toBeNull()
})
test("without documents it says so", async () => {
  await render(<Files files={[]} empty="No document yet." />)
  await expect.element(page.getByText("No document yet.")).toBeVisible()
})
for (const theme of ["light", "dark"])
  test(`everybody can use it, ${theme}`, async () => {
    setTheme(theme)
    try {
      await render(<Files onAdd={() => {}} />)
      await settle()
      await expectNoAxeViolations(document.querySelector("main")!)
    } finally {
      setTheme("light")
    }
  })
