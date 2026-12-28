import { afterEach, expect, test } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Button } from "./button"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "./dialog"
import { Field, FieldError, FieldLabel } from "./field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "./select"

const roles = [
  { value: "viewer", label: "Viewer" },
  { value: "editor", label: "Editor" },
  { value: "owner", label: "Workspace owner" },
]

function Example({
  items = roles,
  invalid = false,
  ...props
}: {
  items?: typeof roles
  invalid?: boolean
  defaultValue?: string
}) {
  return (
    <form>
      <Field name="role" invalid={invalid}>
        <FieldLabel>Role</FieldLabel>
        <Select items={items} {...props}>
          <SelectTrigger>
            <SelectValue placeholder="Choose a role" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Roles</SelectLabel>
              {items.map(({ value, label }) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectGroup>
            <SelectSeparator />
            <SelectItem value="none" disabled>
              No access
            </SelectItem>
          </SelectContent>
        </Select>
        <FieldError match={invalid}>Choose one.</FieldError>
      </Field>
    </form>
  )
}
const trigger = () => page.getByRole("combobox", { name: "Role" })
const focusTrigger = () => (trigger().element() as HTMLElement).focus()
const highlighted = () => document.querySelector("[data-slot=select-item][data-highlighted]")?.textContent
afterEach(() => page.viewport(1024, 768))

test("shows the placeholder, then the label of the chosen item, and submits its value", async () => {
  const screen = await render(<Example />)
  await expect.element(trigger()).toHaveTextContent("Choose a role")
  await trigger().click()
  await page.getByRole("option", { name: "Workspace owner" }).click()
  await expect.element(trigger()).toHaveTextContent("Workspace owner")
  expect(new FormData(screen.container.querySelector("form")!).getAll("role")).toEqual(["owner"])
})
test("opens over the field: the chosen row lies where its name was, and nothing else needs to be found", async () => {
  await render(
    <div style={{ padding: "200px 40px" }}>
      <Example defaultValue="editor" />
    </div>,
  )
  await trigger().click()
  await settle()
  const [field, row] = [trigger(), page.getByRole("option", { name: "Editor" })].map((one) =>
    one.element().getBoundingClientRect(),
  )
  expect(Math.abs(field!.top + field!.height / 2 - row!.top - row!.height / 2)).toBeLessThanOrEqual(1.5)
})
test("in glass it opens below the field, so that no words shine through", async () => {
  await render(
    <div data-material="glass" style={{ padding: "200px 40px" }}>
      <Example defaultValue="editor" />
    </div>,
  )
  await trigger().click()
  await settle()
  expect(document.querySelector("[data-slot=select-content]")!.getBoundingClientRect().top).toBeGreaterThanOrEqual(
    trigger().element().getBoundingClientRect().bottom,
  )
})
test("beside the field when asked, below it", async () => {
  await render(
    <Select items={roles} defaultValue="editor">
      <SelectTrigger aria-label="Role">
        <SelectValue />
      </SelectTrigger>
      <SelectContent overField={false}>
        {roles.map(({ value, label }) => (
          <SelectItem key={value} value={value}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>,
  )
  await trigger().click()
  await settle()
  expect(document.querySelector("[data-slot=select-content]")!.getBoundingClientRect().top).toBeGreaterThanOrEqual(
    trigger().element().getBoundingClientRect().bottom,
  )
})
test("notes start in one line, are part of the option, and stay out of the field", async () => {
  await render(
    <Select items={roles} defaultValue="editor">
      <SelectTrigger aria-label="Role">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {roles.map(({ value, label }) => (
          <SelectItem key={value} value={value} note={`Note of ${value}`}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>,
  )
  await trigger().click()
  await expect.element(page.getByRole("option", { name: "Viewer Note of viewer" })).toBeVisible()
  await settle()
  expect(
    new Set(
      [...document.querySelectorAll("[data-slot=select-note]")].map((note) =>
        Math.round(note.getBoundingClientRect().left),
      ),
    ).size,
  ).toBe(1)
  await expect.element(trigger()).toHaveTextContent("Editor")
})
test("works with arrows, type-ahead and Enter", async () => {
  await render(<Example />)
  focusTrigger()
  await userEvent.keyboard("{ArrowDown}")
  await expect.poll(highlighted).toBe("Viewer")
  // While the list still opens, a key can get lost on a busy machine.
  await settle()
  await userEvent.keyboard("{ArrowDown}")
  await expect.poll(highlighted).toBe("Editor")
  await userEvent.keyboard("w")
  await expect.poll(highlighted).toBe("Workspace owner")
  await userEvent.keyboard("{Enter}")
  await expect.element(page.getByRole("listbox")).not.toBeInTheDocument()
  await expect.element(trigger()).toHaveTextContent("Workspace owner")
})
test("is marked invalid and described by the error of its Field", async () => {
  await render(<Example invalid />)
  await expect.element(trigger()).toHaveAttribute("aria-invalid", "true")
  await expect.element(trigger()).toHaveAccessibleDescription("Choose one.")
})
test("Escape inside a Dialog closes only the list", async () => {
  const screen = await render(
    <Dialog>
      <DialogTrigger render={<Button />}>Open</DialogTrigger>
      <DialogContent>
        <DialogTitle>Invite</DialogTitle>
        <Example />
      </DialogContent>
    </Dialog>,
  )
  await screen.getByRole("button", { name: "Open" }).click()
  await trigger().click()
  await expect.element(page.getByRole("listbox")).toBeVisible()
  await settle()
  await userEvent.keyboard("{Escape}")
  await expect.element(page.getByRole("listbox")).not.toBeInTheDocument()
  await expect.element(page.getByRole("dialog", { name: "Invite" })).toBeVisible()
})
test("200 options with a very long label fit a small screen, and End reaches the last one", async () => {
  await page.viewport(375, 667)
  const items = Array.from({ length: 200 }, (_, i) => ({
    value: `${i}`,
    label: i === 3 ? "Afyonkarahisar".repeat(12) : `City ${i}`,
  }))
  await render(<Example items={items} defaultValue="3" />)
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(375)
  await trigger().click()
  await expect.element(page.getByRole("listbox")).toBeVisible()
  await settle()
  await userEvent.keyboard("{End}{ArrowUp}{ArrowDown}")
  const popup = document.querySelector("[data-slot=select-content]")!.getBoundingClientRect()
  expect(popup).toSatisfy((box: DOMRect) => box.left >= 0 && box.top >= 0 && box.right <= 375 && box.bottom <= 667)
  const last = page.getByRole("option", { name: "City 199" }).element()
  await expect.poll(() => last.getBoundingClientRect().bottom).toBeLessThanOrEqual(popup.bottom)
  await expect.poll(() => last.getBoundingClientRect().top).toBeGreaterThanOrEqual(popup.top)
})
test("the list takes its own density", async () => {
  await render(
    <Select items={roles} defaultOpen>
      <SelectTrigger aria-label="Role">
        <SelectValue />
      </SelectTrigger>
      <SelectContent data-density="compact">
        <SelectItem value="viewer">Viewer</SelectItem>
      </SelectContent>
    </Select>,
  )
  await settle()
  expect(page.getByRole("option").element().getBoundingClientRect().height).toBe(28)
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  await render(<Example defaultValue="editor" />)
  await trigger().click()
  await expect.element(page.getByRole("listbox")).toBeVisible()
  await settle()
  await expectNoAxeViolations(document.body)
})
