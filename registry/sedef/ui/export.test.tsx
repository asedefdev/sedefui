import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Export, type ExportChoice, type ExportLabels, type ExportProps } from "./export"

const labels: ExportLabels = {
  rows: "Hangi satırlar",
  columns: (count) => `${count} sütun`,
  secret: (names) => `${names} gizli.`,
  noSecret: "İçinde gizli bir şey yok.",
  secrets: "Gizli sütunlar",
  cover: "Ört",
  show: "Olduğu gibi",
  format: "Biçim",
  action: (rows) => `${rows} satırı dışa aktar`,
  again: "Yeniden aktar",
  progress: "Dışa aktarma",
  count: (done, total) => `${total} faturanın ${done} tanesi`,
  waiting: (total) => `${total} fatura`,
}
const start: ExportChoice = { scope: "view", columns: ["id", "iban", "contact"], covered: true, format: "xlsx" }
const [onValueChange, onExport] = [vi.fn(), vi.fn()]
function Out(props: Partial<ExportProps>) {
  const [value, setValue] = React.useState(props.value ?? start)
  return (
    <main className="w-140 bg-background p-4">
      <Export
        scopes={[
          { id: "chosen", name: "seçili", rows: 0 },
          { id: "view", name: "bu görünümde", rows: 3118 },
          { id: "all", name: "hepsi", rows: 100000 },
        ]}
        columns={[
          { id: "id", name: "Fatura" },
          { id: "iban", name: "IBAN", secret: "Banka hesabı" },
          { id: "contact", name: "İlgili", secret: "Bir kişiyi adıyla anar" },
        ]}
        formats={[
          { id: "xlsx", name: "Excel" },
          { id: "csv", name: "CSV" },
        ]}
        onExport={onExport}
        note="Yaklaşık 0,3 MB"
        locale="tr-TR"
        labels={labels}
        {...props}
        value={value}
        onValueChange={(next) => {
          onValueChange(next)
          setValue(next)
        }}
      />
    </main>
  )
}
const show = async (props: Partial<ExportProps> = {}) => {
  onValueChange.mockClear()
  onExport.mockClear()
  await page.viewport(1024, 768)
  await render(<Out {...props} />)
  await settle()
}
const action = () => page.getByRole("button", { name: /aktar/ })

test("says before it leaves how many rows, which columns, and what is private", async () => {
  await show()
  await expect.element(page.getByRole("radio", { name: /3\.118/ })).toBeChecked()
  await expect.element(page.getByText("3 sütun")).toBeVisible()
  await expect.element(page.getByText("IBAN ve İlgili gizli.")).toBeVisible()
  await expect.element(page.getByRole("radio", { name: "Ört" })).toBeChecked()
  await action().click()
  expect(onExport).toHaveBeenCalledExactlyOnceWith(start)
})
test("the sentence follows the columns, which keep their order", async () => {
  await show()
  await page.getByRole("checkbox", { name: /IBAN/ }).click()
  await expect.element(page.getByText("İlgili gizli.")).toBeVisible()
  await page.getByRole("checkbox", { name: /İlgili/ }).click()
  await expect.element(page.getByText(labels.noSecret)).toBeVisible()
  await expect.element(page.getByRole("radio", { name: "Ört" })).toBeDisabled()
  await page.getByRole("checkbox", { name: /IBAN/ }).click()
  expect(onValueChange).toHaveBeenLastCalledWith({ ...start, columns: ["id", "iban"] })
})
test("the arrow keys choose the rows, and skip a choice without any", async () => {
  await show()
  await expect.element(page.getByRole("radio", { name: /seçili/ })).toBeDisabled()
  ;(page.getByRole("radio", { name: /3\.118/ }).element() as HTMLElement).focus()
  await userEvent.keyboard("{ArrowRight}")
  expect(onValueChange).toHaveBeenLastCalledWith({ ...start, scope: "all" })
  await expect.element(page.getByRole("button", { name: "100.000 satırı dışa aktar" })).toBeVisible()
})
test("to show what is private is a choice somebody makes", async () => {
  await show()
  await page.getByRole("radio", { name: "Olduğu gibi" }).click()
  expect(onValueChange).toHaveBeenLastCalledWith({ ...start, covered: false })
})
test("without a column nothing can leave", async () => {
  await show({ value: { ...start, columns: [] } })
  await expect.element(action()).toBeDisabled()
})
test("while it leaves nothing can be changed, and afterwards it can leave again", async () => {
  await show({ done: 1200 })
  await expect.element(page.getByRole("progressbar", { name: "Dışa aktarma" })).toHaveAttribute("aria-valuenow", "1200")
  await expect.element(action()).toHaveAttribute("aria-busy", "true")
  expect(page.getByRole("checkbox", { name: /IBAN/ }).element().closest("[inert]")).not.toBeNull()
  await show({ done: 3118, note: "faturalar.xlsx hazır" })
  await expect.element(page.getByRole("button", { name: "Yeniden aktar" })).toBeEnabled()
  await expect.element(page.getByText("faturalar.xlsx hazır")).toBeVisible()
})
test.each(["light", "dark"])("accessible in %s theme", async (theme) => {
  setTheme(theme)
  await show()
  await expectNoAxeViolations(document.body)
})
