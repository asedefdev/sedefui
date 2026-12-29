import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Checkbox } from "./checkbox"
import { Field, FieldLabel } from "./field"
import { FormNeed, FormSection, SectionedForm, type SectionedFormProps } from "./form-section"
import { Input } from "./input"

const labels: SectionedFormProps["labels"] = {
  sections: "Bölümler",
  complete: "tamam",
  missing: (fields, sections) => `${sections} bölümde ${fields} alan eksik`,
  ready: "Eksik yok",
  next: "Sıradaki eksik",
  save: "Gönder",
  saved: "Gönderildi",
  after: "Önce Lena Vogt bakıyor.",
}
const One = ({ name, label, required, value }: { name: string; label: string; required?: boolean; value?: string }) => (
  <Field>
    <FieldLabel>
      {label} <FormNeed name={name} optional="isterseniz" missing="eksik" />
    </FieldLabel>
    <Input name={name} required={required} defaultValue={value} />
  </Field>
)
const onSave = vi.fn()
const Example = (props: Partial<SectionedFormProps>) => (
  <SectionedForm
    label="Yeni tedarikçi"
    locale="tr"
    labels={labels}
    onSave={(event) => onSave(Object.fromEntries(new FormData(event.currentTarget)))}
    sections={[
      {
        id: "who",
        name: "Şirket",
        text: "Ticaret sicilindeki gibi.",
        children: (
          <>
            <One name="name" label="Ad" required value="Rhein Technik" />
            <One name="tax" label="Vergi no" required />
            <One name="since" label="Kuruluş" />
          </>
        ),
      },
      {
        id: "where",
        name: "Adres",
        children: (
          <>
            {["street", "city", "zip", "country"].map((name) => (
              <One key={name} name={name} label={name} required value="x" />
            ))}
          </>
        ),
      },
      { id: "money", name: "Ödeme", children: <One name="iban" label="IBAN" required /> },
    ]}
    {...props}
  />
)
const status = () => page.getByRole("status")
const section = (name: string) => page.getByRole("navigation").getByRole("button", { name: new RegExp(name) })

test("it counts what is required and empty, in each section and in all", async () => {
  await render(<Example />)
  await expect.element(status()).toHaveTextContent("2 bölümde 2 alan eksik")
  await expect.element(section("Şirket")).toHaveTextContent("Şirket1")
  await expect.element(section("Adres tamam")).toBeVisible()
  await page.getByRole("textbox", { name: /Vergi no/ }).fill("   ")
  await expect.element(status()).toHaveTextContent("2 bölümde 2 alan eksik")
  await page.getByRole("textbox", { name: /Vergi no/ }).fill("DE123")
  await expect.element(status()).toHaveTextContent("1 bölümde 1 alan eksik")
  await expect.element(section("Şirket tamam")).toBeVisible()
})
test("the button goes to what is missing, and saves when nothing is", async () => {
  onSave.mockClear()
  await render(<Example />)
  const tax = page.getByRole("textbox", { name: /Vergi no/ })
  await expect.element(page.getByText("isterseniz")).toBeInTheDocument()
  expect(page.getByText("eksik", { exact: true }).query()).toBeNull()
  await page.getByRole("button", { name: "Gönder" }).click()
  await expect.element(tax).toHaveFocus()
  await expect.element(page.getByText("eksik", { exact: true }).first()).toBeVisible()
  expect(onSave).not.toHaveBeenCalled()
  await userEvent.keyboard("DE123{Enter}")
  await expect.element(page.getByRole("textbox", { name: /IBAN/ })).toHaveFocus()
  await userEvent.keyboard("DE89{Enter}")
  expect(onSave).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ tax: "DE123", iban: "DE89", since: "" }))
})
test("the list goes to a section, and follows when somebody scrolls", async () => {
  await render(<Example />)
  await section("Ödeme").click()
  await expect.element(section("Ödeme")).toHaveAttribute("aria-current", "true")
  const box = document.querySelector<HTMLElement>("[data-section=money]")!.parentElement!
  await expect.poll(() => box.scrollTop).toBeGreaterThan(100)
  await new Promise((done) => setTimeout(done, 700))
  box.scrollTo(0, 0)
  await expect.element(section("Şirket")).toHaveAttribute("aria-current", "true")
})
test("a value that the app sets counts, too, and so does a mark", async () => {
  const Owned = () => {
    const [value, setValue] = React.useState("")
    return (
      <>
        <button type="button" onClick={() => setValue("DE89")}>
          Bankadan al
        </button>
        <Example
          sections={[
            {
              id: "money",
              name: "Ödeme",
              children: (
                <>
                  <Field>
                    <FieldLabel>IBAN</FieldLabel>
                    <Input name="iban" required value={value} onChange={(event) => setValue(event.target.value)} />
                  </Field>
                  <Field orientation="horizontal">
                    <Checkbox name="sure" required />
                    <FieldLabel>Bankayı aradım</FieldLabel>
                  </Field>
                </>
              ),
            },
          ]}
        />
      </>
    )
  }
  await render(<Owned />)
  await expect.element(status()).toHaveTextContent("1 bölümde 2 alan eksik")
  await page.getByRole("button", { name: "Bankadan al" }).click()
  await expect.element(status()).toHaveTextContent("1 bölümde 1 alan eksik")
  await page.getByRole("checkbox").click()
  await expect.element(status()).toHaveTextContent("Eksik yok")
})
test("while it is sent the button waits, and after that it says what happens now", async () => {
  onSave.mockClear()
  const screen = await render(<Example state="saving" />)
  await expect.element(page.getByRole("button", { name: "Gönder" })).toHaveAttribute("aria-busy", "true")
  await screen.rerender(<Example state="saved" />)
  await expect.element(status()).toHaveTextContent("Önce Lena Vogt bakıyor.")
  await expect.element(page.getByRole("button", { name: "Gönderildi" })).toBeDisabled()
  expect(onSave).not.toHaveBeenCalled()
})
test("a section alone is a heading, a sentence and its content, and nothing to save", async () => {
  await render(
    <FormSection title="Posta" level={2} text="Siz yokken ne gönderelim.">
      <p>Haftada bir özet</p>
    </FormSection>,
  )
  await expect
    .element(page.getByRole("region", { name: "Posta" }))
    .toHaveTextContent("PostaSiz yokken ne gönderelim.Haftada bir özet")
  await expect.element(page.getByRole("heading", { level: 2, name: "Posta" })).toBeVisible()
  expect(document.querySelectorAll("form, button, [role=status]")).toHaveLength(0)
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  const screen = await render(<Example />)
  await page.getByRole("button", { name: "Gönder" }).click()
  await settle()
  await expectNoAxeViolations(screen.container)
})
