import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import {
  Checklist,
  type ChecklistAnswer,
  type ChecklistEntry,
  type ChecklistItem,
  type ChecklistLabels,
  type ChecklistProps,
} from "./checklist"

const answers: ChecklistAnswer[] = [
  { id: "yes", name: "Yes" },
  { id: "no", name: "No", isBad: true, needs: ["photo", "note"] },
  { id: "none", name: "Not here" },
]
const items: ChecklistItem[] = [
  { id: "floor", question: "Is the floor dry?" },
  { id: "straps", question: "Are all pallets strapped?", todo: "Leave the pallet where it is." },
  { id: "cold", question: "How warm is it?", number: { min: 2, max: 8, needs: ["note"] }, todo: "Close the doors." },
]
const labels: ChecklistLabels = {
  open: (count) => `${count} still open`,
  unsent: (count) => `${count} only on this phone`,
  next: "Next open one",
  notSent: "Not sent",
  number: "Write the number",
  photo: "Photo",
  removePhoto: (name) => `Remove ${name}`,
  note: "What did you see?",
  missing: (needs) => `Missing: ${needs.join(", ")}`,
  clear: "Take the answer back",
}
function Example({
  start = {},
  onAnswer,
  ...props
}: Partial<ChecklistProps> & {
  start?: Record<string, ChecklistEntry>
  onAnswer?: (id: string, entry: ChecklistEntry) => void
}) {
  const [value, setValue] = React.useState(start)
  return (
    <main className="w-160">
      <Checklist
        label="Check at gate 4"
        items={items}
        answers={answers}
        value={value}
        onValueChange={(id, entry) => {
          onAnswer?.(id, entry)
          setValue((old) => ({ ...old, [id]: { ...entry, by: "Selin", at: "09:42" } }))
        }}
        locale="en-GB"
        labels={labels}
        {...props}
      />
    </main>
  )
}
const group = (name: string) => page.getByRole("group", { name })
const answer = (question: string, name: string) =>
  group(question).getByRole("button", { name: new RegExp(`^${name}\\b`) })

test("an answer says who gave it and when, and one question less is open", async () => {
  const onAnswer = vi.fn()
  await render(<Example onAnswer={onAnswer} />)
  await expect.element(page.getByText("3 still open")).toBeVisible()
  await answer("Is the floor dry?", "Yes").click()
  expect(onAnswer).toHaveBeenCalledWith("floor", { answer: "yes" })
  await expect.element(answer("Is the floor dry?", "Yes")).toHaveAttribute("aria-pressed", "true")
  await expect.element(answer("Is the floor dry?", "Yes")).toHaveTextContent("Yes Selin 09:42")
  await expect.element(page.getByText("2 still open")).toBeVisible()
})
test("a second press takes nothing back, and a button does", async () => {
  const onAnswer = vi.fn()
  await render(<Example onAnswer={onAnswer} />)
  await answer("Is the floor dry?", "Yes").click()
  await answer("Is the floor dry?", "Yes").click()
  expect(onAnswer).toHaveBeenCalledOnce()
  await page.getByRole("button", { name: "Take the answer back" }).click()
  await expect.element(answer("Is the floor dry?", "Yes")).toHaveAttribute("aria-pressed", "false")
})
test("what is not as it should be opens what has to be done, and stays open until photo and note are there", async () => {
  const onPhotos = vi.fn()
  const screen = await render(<Example onPhotos={onPhotos} />)
  await answer("Are all pallets strapped?", "No").click()
  await expect.element(page.getByText("Leave the pallet where it is.")).toBeVisible()
  await expect.element(page.getByText("Missing: photo, note")).toBeVisible()
  await page.getByRole("textbox", { name: "What did you see?" }).fill("Torn")
  await expect.element(page.getByText("Missing: photo")).toBeVisible()
  await expect.element(page.getByText("3 still open")).toBeVisible()
  const files = new DataTransfer()
  files.items.add(new File(["x"], "strap.png", { type: "image/png" }))
  const input = screen.container.querySelector<HTMLInputElement>("input[type=file]")!
  input.files = files.files
  input.dispatchEvent(new Event("change", { bubbles: true }))
  expect(onPhotos.mock.calls[0]).toMatchObject(["straps", [{ name: "strap.png" }]])
})
test("a number outside its limits is treated like a wrong answer, once it is written", async () => {
  const onAnswer = vi.fn()
  await render(<Example onAnswer={onAnswer} />)
  await page.getByRole("textbox", { name: "How warm is it?" }).fill("11.5")
  expect(onAnswer).not.toHaveBeenCalled()
  await userEvent.keyboard("{Enter}")
  expect(onAnswer).toHaveBeenCalledWith("cold", { number: 11.5 })
  await expect.element(page.getByText("Close the doors.")).toBeVisible()
})
test("the arrow keys go through answers and questions, and only the space bar writes", async () => {
  const onAnswer = vi.fn()
  await render(<Example onAnswer={onAnswer} />)
  answer("Is the floor dry?", "Yes").element().focus()
  await userEvent.keyboard("{ArrowRight}{ArrowDown}")
  await expect.element(answer("Are all pallets strapped?", "No")).toHaveFocus()
  expect(onAnswer).not.toHaveBeenCalled()
  await userEvent.keyboard(" ")
  expect(onAnswer).toHaveBeenCalledWith("straps", { answer: "no" })
})
test("from right to left the left arrow goes on", async () => {
  await render(
    <div dir="rtl">
      <Example />
    </div>,
  )
  answer("Is the floor dry?", "Yes").element().focus()
  await userEvent.keyboard("{ArrowLeft}")
  await expect.element(answer("Is the floor dry?", "No")).toHaveFocus()
})
test("what is not sent says so in words and is counted, and the button goes to the next open question", async () => {
  await render(<Example start={{ floor: { answer: "yes", at: "09:40", isUnsent: true } }} />)
  await expect.element(answer("Is the floor dry?", "Yes")).toHaveTextContent("Yes Not sent 09:40")
  await expect.element(page.getByText("1 only on this phone")).toBeVisible()
  await page.getByRole("button", { name: "Next open one" }).click()
  await expect.element(answer("Are all pallets strapped?", "Yes")).toHaveFocus()
})
test("while it is disabled it is only read, and without questions it says so", async () => {
  const screen = await render(<Example disabled start={{ floor: { answer: "yes" } }} />)
  await expect.element(answer("Is the floor dry?", "No")).toBeDisabled()
  await screen.rerender(<Example items={[]} empty="Nothing to check" />)
  await expect.element(page.getByText("Nothing to check")).toBeVisible()
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  const screen = await render(
    <Example
      onPhotos={() => {}}
      start={{
        floor: { answer: "yes", by: "Selin", at: "09:40" },
        straps: { answer: "no", isUnsent: true, at: "09:41" },
        cold: { number: 11, by: "Selin", at: "09:42", note: "Warm" },
      }}
    />,
  )
  await settle()
  await expectNoAxeViolations(screen.container)
})
test.each(["w-62", "w-72"])("what is not sent is never cut, at %s", async (width) => {
  await render(<Example className={width} start={{ floor: { answer: "yes", at: "09:40", isUnsent: true } }} />)
  const words = page.getByText("Not sent", { exact: true }).element()
  expect(words.scrollWidth).toBeLessThanOrEqual(words.clientWidth)
  const own = words.getBoundingClientRect()
  const line = words.parentElement!.getBoundingClientRect()
  expect(own.top).toBeGreaterThanOrEqual(line.top - 0.5)
  expect(own.bottom).toBeLessThanOrEqual(line.bottom + 0.5)
})
