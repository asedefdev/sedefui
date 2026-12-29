import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { PeoplePicker, type PeoplePickerProps, type Pickable } from "./people-picker"

const people: Pickable[] = [
  {
    id: "lena",
    name: "Lena Vogt",
    kind: "person",
    note: "Ekip lideri",
    blocked: "yalnızca 10.000 €'ya kadar",
    canAsk: true,
  },
  { id: "omar", name: "Ömer Haddad", kind: "person", note: "Finans müdürü", may: "250.000 €'ya kadar" },
  { id: "board", name: "Yönetim kurulu", kind: "team", members: ["Ada Yılmaz", "Inês Duarte"], may: "sınırsız" },
  { id: "ledger", name: "Defter", kind: "agent", tone: "lagoon", blocked: "agent imza atamaz" },
  { id: "isil", name: "Işıl Çağlar", kind: "person", note: "Denetçi", may: "50.000 €'ya kadar" },
]
const labels: PeoplePickerProps["labels"] = {
  placeholder: "Kişi, ekip ya da agent",
  another: "Bir kişi daha",
  chosen: "seçildi",
  ask: "Yetki iste",
  remove: (name) => `${name} çıksın`,
  able: (able, all) => `${all} kişiden ${able} kişi imzalayabilir`,
  none: "Bu adda kimse yok",
  loading: "Kimler var, bakılıyor",
}
const [onChange, onBlocked] = [vi.fn(), vi.fn()]
function Example({ first = [], ...props }: Partial<PeoplePickerProps> & { first?: string[] }) {
  const [value, setValue] = React.useState(first)
  return (
    <PeoplePicker
      className="w-96"
      label="Kim onaylasın?"
      locale="tr"
      labels={labels}
      options={people}
      value={value}
      onValueChange={(next) => {
        onChange(next)
        setValue(next)
      }}
      onBlocked={onBlocked}
      {...props}
    />
  )
}
const field = () => page.getByRole("combobox", { name: "Kim onaylasın?" })
const names = () =>
  [...document.querySelectorAll("[role=option]")].map((one) => people.find(({ id }) => one.id.endsWith(`-${id}`))?.id)

test("who cannot be chosen stays in the list, at its end, and says why", async () => {
  await render(<Example />)
  expect(names()).toEqual(["omar", "board", "isil", "lena", "ledger"])
  await expect.element(page.getByRole("option", { name: /Defter.*agent imza atamaz/ })).toHaveAttribute("aria-disabled")
  await expect.element(page.getByRole("status")).toHaveTextContent("5 kişiden 3 kişi imzalayabilir")
})
test("a press chooses and takes out again, and one who is blocked is only told to the app", async () => {
  onChange.mockClear()
  await render(<Example />)
  const omar = page.getByRole("option", { name: /Ömer Haddad/ })
  await omar.click()
  expect(onChange).toHaveBeenLastCalledWith(["omar"])
  await expect.element(omar).toHaveAttribute("aria-selected", "true")
  await page.getByRole("option", { name: /Lena Vogt/ }).click({ force: true })
  expect(onChange).toHaveBeenCalledOnce()
  expect(onBlocked).toHaveBeenLastCalledWith(expect.objectContaining({ id: "lena", canAsk: true }))
  await page.getByRole("button", { name: "Ömer Haddad çıksın" }).click()
  expect(onChange).toHaveBeenLastCalledWith([])
  await expect.element(field()).toHaveFocus()
})
test("it is found with other letters, and with the keyboard alone", async () => {
  onChange.mockClear()
  await render(<Example />)
  await field().click()
  await userEvent.keyboard("isil")
  expect(names()).toEqual(["isil"])
  await userEvent.keyboard("{Enter}")
  expect(onChange).toHaveBeenLastCalledWith(["isil"])
  await expect.element(field()).toHaveValue("")
  await userEvent.keyboard("{ArrowDown}{Enter}")
  expect(onChange).toHaveBeenLastCalledWith(["isil", "board"])
  await userEvent.keyboard("{Backspace}")
  expect(onChange).toHaveBeenLastCalledWith(["isil"])
  await userEvent.keyboard("zzz")
  await expect.element(page.getByText("Bu adda kimse yok")).toBeVisible()
  await userEvent.keyboard("{Escape}")
  expect(names()).toHaveLength(5)
})
test("with one place, the next one takes it", async () => {
  await render(<Example max={1} first={["omar"]} />)
  await page.getByRole("option", { name: /Işıl/ }).click()
  expect(onChange).toHaveBeenLastCalledWith(["isil"])
})
test("a hundred thousand people are found at once, and few of them are drawn", async () => {
  const many: Pickable[] = Array.from({ length: 100_000 }, (_, index) => ({
    id: `p${index}`,
    name: `Kişi ${index}`,
    kind: "person",
  }))
  await render(<Example options={many} />)
  const drawn = () => document.querySelectorAll("[role=option]").length
  expect(drawn()).toBeLessThan(30)
  await field().click()
  // Up from the first one is the last one.
  await userEvent.keyboard("{ArrowUp}")
  await expect.element(page.getByRole("option", { name: "Kişi 99999" })).toBeInViewport()
  expect(field().element().getAttribute("aria-activedescendant")).toBe(
    page.getByRole("option", { name: "Kişi 99999" }).element().id,
  )
  expect(drawn()).toBeLessThan(30)
  await field().fill("Kişi 54321")
  await expect.element(page.getByRole("option", { name: "Kişi 54321" })).toBeInViewport()
})
test("while the app still reads who there is, it says so", async () => {
  await render(<Example options={[]} loading />)
  await expect.element(page.getByText("Kimler var, bakılıyor")).toBeVisible()
  await expect.element(page.getByRole("listbox")).toHaveAttribute("aria-busy", "true")
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  const screen = await render(<Example first={["omar", "board"]} />)
  await settle()
  await expectNoAxeViolations(screen.container)
})
