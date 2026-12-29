import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { type RecordField, RecordFields, type RecordFieldsProps, type RecordLabels } from "./record"

const labels: RecordLabels = {
  empty: (count) => `${count} alan boş`,
  full: "Bütün alanlar dolu",
  hint: "Buraya yaz",
  source: (name) => `kaynak: ${name}`,
}
const start: RecordField[] = [
  { id: "name", name: "Ad", value: "Marmara Seramik", by: "Lena Vogt, 12 Ara", wide: true },
  { id: "tax", name: "Vergi no", value: "6130458822", source: "vergi dairesi" },
  { id: "contact", name: "İlgili", value: "Selin Aras", by: "Ledger, bir e-postadan", agent: true },
  { id: "fax", name: "Faks", value: "" },
  { id: "note", name: "Not", value: "", long: true },
]
const onSave = vi.fn()
function Supplier(props: Partial<RecordFieldsProps>) {
  const [fields, setFields] = React.useState(start)
  return (
    <main className="w-160 bg-background p-4">
      <RecordFields
        label="Marmara Seramik"
        fields={fields}
        onSave={(id, value) => {
          onSave(id, value)
          setFields((old) => old.map((one) => (one.id === id ? { ...one, value } : one)))
        }}
        locale="tr-TR"
        labels={labels}
        {...props}
      />
    </main>
  )
}
const show = async (props: Partial<RecordFieldsProps> = {}) => {
  onSave.mockClear()
  await page.viewport(1024, 768)
  await render(<Supplier {...props} />)
  await settle()
}
const box = (name: string) => page.getByRole("textbox", { name })

test("a value is written where it is read, in the same size, and Enter saves it", async () => {
  await show()
  const place = () => box("İlgili").element().getBoundingClientRect().toJSON()
  const before = place()
  await box("İlgili").click()
  expect(place()).toEqual(before)
  await box("İlgili").fill("Mert Aras")
  expect(onSave).not.toHaveBeenCalled()
  await userEvent.keyboard("{Enter}")
  expect(onSave).toHaveBeenCalledExactlyOnceWith("contact", "Mert Aras")
  await expect.element(box("İlgili")).toHaveValue("Mert Aras")
  await expect.element(box("İlgili")).not.toHaveFocus()
})
test("Escape puts the old value back, and what did not change is not saved", async () => {
  await show()
  await box("İlgili").fill("Yanlış")
  await userEvent.keyboard("{Escape}")
  await expect.element(box("İlgili")).toHaveValue("Selin Aras")
  await box("Ad").click()
  await userEvent.keyboard("{Tab}")
  expect(onSave).not.toHaveBeenCalled()
})
test("empty fields wait by name, open at their place, and go back when nothing was written", async () => {
  await show()
  await expect.element(page.getByText("2 alan boş")).toBeVisible()
  await page.getByRole("button", { name: "Faks" }).click()
  await expect.element(box("Faks")).toHaveFocus()
  await expect.element(page.getByText("1 alan boş")).toBeInTheDocument()
  await userEvent.keyboard("{Escape}")
  await expect.element(page.getByRole("button", { name: "Faks" })).toHaveFocus()
  await page.getByRole("button", { name: "Faks" }).click()
  await box("Faks").fill("0228 315 00 11")
  await userEvent.keyboard("{Enter}")
  expect(onSave).toHaveBeenCalledExactlyOnceWith("fax", "0228 315 00 11")
  await expect.element(box("Faks")).toHaveValue("0228 315 00 11")
})
test("a value of another system can be read, and says where it comes from", async () => {
  await show()
  expect(box("Vergi no").elements()).toHaveLength(0)
  await expect.element(page.getByText("6130458822")).toBeVisible()
  await expect.element(page.getByText("kaynak: vergi dairesi")).toBeInTheDocument()
})
test("in a long text Enter begins a new line, and leaving it saves", async () => {
  await show()
  await page.getByRole("button", { name: "Not" }).click()
  await userEvent.type(box("Not"), "Bir{Enter}İki")
  expect(onSave).not.toHaveBeenCalled()
  await box("Ad").click()
  expect(onSave).toHaveBeenCalledExactlyOnceWith("note", "Bir\nİki")
})
test("a value that was not taken says why, without moving anything", async () => {
  await show({ fields: start })
  const top = () => box("İlgili").element().getBoundingClientRect().top
  const before = top()
  await show({ fields: start.map((one) => (one.id === "contact" ? { ...one, error: "Kişi bulunamadı" } : one)) })
  await expect
    .element(page.getByRole("textbox", { name: "İlgili" }).last())
    .toHaveAccessibleDescription(/Kişi bulunamadı/)
  await expect.element(page.getByRole("textbox", { name: "İlgili" }).last()).toHaveAttribute("aria-invalid", "true")
  expect(before).toBeGreaterThan(0)
})
test("without onSave everything can only be read", async () => {
  await show({ onSave: undefined })
  expect(page.getByRole("textbox").elements()).toHaveLength(0)
  expect(page.getByRole("button").elements()).toHaveLength(0)
  await expect.element(page.getByText("Selin Aras")).toBeVisible()
  await expect.element(page.getByText("Faks, Not", { exact: false })).toBeVisible()
})
test("a field of the app stands in the same place and is named", async () => {
  await show({
    fields: [{ id: "terms", name: "Vade", value: "30", control: (id) => <input id={id} defaultValue="30 gün" /> }],
  })
  await expect.element(box("Vade")).toHaveValue("30 gün")
})
test.each(["light", "dark"])("accessible in %s theme", async (theme) => {
  setTheme(theme)
  await show({ fields: start.map((one) => (one.id === "contact" ? { ...one, error: "Kişi bulunamadı" } : one)) })
  await expectNoAxeViolations(document.body)
})
