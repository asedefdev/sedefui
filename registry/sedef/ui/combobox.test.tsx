import { afterEach, expect, test } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Button } from "./button"
import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
} from "./combobox"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "./dialog"
import { Field, FieldError, FieldLabel } from "./field"

type City = { value: string; label: string }
const cities: City[] = ["İstanbul", "Işık", "Isparta", "İzmir", "Şanlıurfa"].map((label) => ({
  value: label.toLocaleLowerCase("tr"),
  label,
}))

function Example({
  locale = "tr",
  items = cities,
  invalid = false,
  defaultValue,
}: {
  locale?: string
  items?: City[]
  invalid?: boolean
  defaultValue?: City
}) {
  return (
    <form>
      <Field name="city" invalid={invalid}>
        <FieldLabel>City</FieldLabel>
        <Combobox items={items} locale={locale} defaultValue={defaultValue}>
          <ComboboxInput triggerLabel="Show cities" clearLabel="Clear city" placeholder="Search" />
          <ComboboxContent>
            <ComboboxEmpty>No city found.</ComboboxEmpty>
            <ComboboxList>
              {(city: City) => (
                <ComboboxItem key={city.value} value={city}>
                  {city.label}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
        <FieldError match={invalid}>Choose a city.</FieldError>
      </Field>
    </form>
  )
}
const input = () => page.getByRole("combobox", { name: "City" })
const options = () =>
  page
    .getByRole("option")
    .elements()
    .map((option) => option.textContent)
afterEach(() => page.viewport(1024, 768))

test("filters while typing, picks with the keyboard and submits the value", async () => {
  const screen = await render(<Example />)
  await input().fill("izm")
  await expect.poll(options).toEqual(["İzmir"])
  await userEvent.keyboard("{Enter}")
  await expect.element(input()).toHaveValue("İzmir")
  await expect.element(page.getByRole("listbox")).not.toBeInTheDocument()
  expect(new FormData(screen.container.querySelector("form")!).getAll("city")).toEqual(["izmir"])
})
test.each([
  ["istanbul", ["İstanbul"]],
  ["ışık", ["Işık"]],
  ["ISPARTA", ["Isparta"]],
  ["izmır", ["İzmir"]],
  ["sanliurfa", ["Şanlıurfa"]],
])("tr: %s finds %s", async (query, found) => {
  await render(<Example />)
  await input().fill(query)
  await expect.poll(options).toEqual(found)
})
test("the field shows the word that Enter would write, and the row where the letters were found", async () => {
  await render(<Example />)
  const rest = () => document.querySelector("[data-slot=combobox-rest]")?.lastChild?.textContent
  await input().fill("ız")
  await expect.poll(rest).toBe("mir")
  expect(page.getByRole("option").element().querySelector(".font-semibold")!.textContent).toBe("İz")
  // Found inside the word, so there is no rest to write.
  await input().fill("mir")
  await expect.poll(options).toEqual(["İzmir"])
  await expect.poll(rest).toBeUndefined()
  await input().fill("iz")
  await userEvent.keyboard("{Enter}")
  await expect.element(input()).toHaveValue("İzmir")
  expect(rest()).toBeUndefined()
})
test("a Latin word in a right-to-left field has no rest, since it begins at the other end", async () => {
  document.documentElement.dir = "rtl"
  await render(<Example />)
  await input().fill("iz")
  await expect.poll(options).toEqual(["İzmir"])
  expect(document.querySelector<HTMLElement>("[data-slot=combobox-rest]")!.offsetWidth).toBe(0)
  document.documentElement.dir = ""
})
test("a chosen city does not filter the list when it opens again", async () => {
  await render(<Example defaultValue={cities[3]} />)
  await page.getByRole("button", { name: "Show cities" }).click()
  await expect.poll(() => options().length).toBe(cities.length)
})
test("a note stands at the end of the row, and not in the field", async () => {
  await render(
    <Combobox items={cities}>
      <ComboboxInput aria-label="City" triggerLabel="Show cities" />
      <ComboboxContent>
        <ComboboxList>
          {(city: City) => (
            <ComboboxItem key={city.value} value={city} note="73">
              {city.label}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>,
  )
  await input().fill("izm")
  await userEvent.keyboard("{Enter}")
  await expect.element(input()).toHaveValue("İzmir")
})
test("says when nothing matches, in a live region", async () => {
  await render(<Example />)
  await input().fill("xyz")
  const empty = page.getByText("No city found.")
  await expect.element(empty).toBeVisible()
  expect(empty.element().closest("[aria-live=polite], [role=status]")).not.toBeNull()
})
test("the empty message takes no room while there are matches", async () => {
  await render(<Example />)
  await input().click()
  await expect.element(page.getByRole("listbox")).toBeVisible()
  await expect.element(page.getByText("No city found.")).not.toBeInTheDocument()
  expect(document.querySelector("[data-slot=combobox-empty]")!.getBoundingClientRect().height).toBe(0)
})
test("the named buttons open the list and clear the value", async () => {
  await render(<Example defaultValue={cities[0]} />)
  await page.getByRole("button", { name: "Clear city" }).click()
  await expect.element(input()).toHaveValue("")
  await page.getByRole("button", { name: "Show cities" }).click()
  await expect.element(page.getByRole("listbox")).toBeVisible()
})
test("the list lines up with the whole field", async () => {
  await render(<Example />)
  await input().click()
  await settle()
  const [group, popup] = ["combobox-input", "combobox-content"].map((slot) =>
    document.querySelector(`[data-slot=${slot}]`)!.getBoundingClientRect(),
  )
  expect(Math.abs(group!.width - popup!.width)).toBeLessThanOrEqual(10)
  expect(popup!.top).toBeGreaterThanOrEqual(group!.bottom)
})
test("shows groups with their names", async () => {
  const groups = [
    { value: "Marmara", items: [cities[0]!] },
    { value: "Ege", items: [cities[3]!] },
  ]
  await render(
    <Combobox items={groups}>
      <ComboboxInput aria-label="City" triggerLabel="Show cities" />
      <ComboboxContent>
        <ComboboxList>
          {(group: (typeof groups)[number]) => (
            <ComboboxGroup key={group.value} items={group.items}>
              <ComboboxLabel>{group.value}</ComboboxLabel>
              <ComboboxCollection>
                {(city: City) => (
                  <ComboboxItem key={city.value} value={city}>
                    {city.label}
                  </ComboboxItem>
                )}
              </ComboboxCollection>
            </ComboboxGroup>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>,
  )
  await input().click()
  await expect.element(page.getByRole("group", { name: "Ege" }).getByRole("option")).toHaveTextContent("İzmir")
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
  await input().click()
  await expect.element(page.getByRole("listbox")).toBeVisible()
  await settle()
  await userEvent.keyboard("{Escape}")
  await expect.element(page.getByRole("listbox")).not.toBeInTheDocument()
  await expect.element(page.getByRole("dialog", { name: "Invite" })).toBeVisible()
})
test("a long list stays inside a small screen and scrolls to the last option", async () => {
  await page.viewport(375, 667)
  await render(
    <Example
      items={Array.from({ length: 200 }, (_, i) => ({
        value: `${i}`,
        label: i === 0 ? "Afyonkarahisar".repeat(12) : `City ${i}`,
      }))}
    />,
  )
  await input().click()
  await expect.element(page.getByRole("listbox")).toBeVisible()
  await settle()
  await userEvent.keyboard("{ArrowUp}")
  const popup = document.querySelector("[data-slot=combobox-content]")!.getBoundingClientRect()
  expect(popup).toSatisfy((box: DOMRect) => box.left >= 0 && box.top >= 0 && box.right <= 375 && box.bottom <= 667)
  const last = page.getByRole("option", { name: "City 199" }).element()
  await expect.poll(() => last.hasAttribute("data-highlighted")).toBe(true)
  await expect.poll(() => last.getBoundingClientRect().bottom).toBeLessThanOrEqual(popup.bottom)
})
test("is marked invalid and described by the error of its Field", async () => {
  await render(<Example invalid />)
  await expect.element(input()).toHaveAttribute("aria-invalid", "true")
  await expect.element(input()).toHaveAccessibleDescription("Choose a city.")
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  await render(<Example defaultValue={cities[1]} />)
  await input().click()
  await expect.element(page.getByRole("listbox")).toBeVisible()
  await settle()
  await expectNoAxeViolations(document.body)
})
