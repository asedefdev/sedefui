import { DirectionProvider } from "@base-ui/react/direction-provider"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Field, FieldError, FieldLabel } from "./field"
import { ValuesInput, type ValuesInputProps } from "./values-input"

type Props = Partial<
  Pick<ValuesInputProps, "value" | "defaultValue" | "onValueChange" | "onNote" | "separator" | "disabled">
> & { mail?: boolean; invalid?: boolean }
const Example = ({ mail = false, invalid = false, ...props }: Props) => (
  <form className="w-96">
    <Field name="people" invalid={invalid}>
      <FieldLabel>Alacaklar</FieldLabel>
      <ValuesInput
        placeholder="Adres ekle"
        removeLabel={(one) => `${one} çıkar`}
        editLabel={(one) => `${one} düzelt`}
        {...(mail
          ? { isValid: (one: string) => /^\S+@\S+\.\S+$/.test(one), invalidLabel: "eksik" }
          : { isValid: undefined, invalidLabel: undefined })}
        {...props}
      />
      <FieldError match={invalid}>Biri eksik.</FieldError>
    </Field>
    <button type="reset">Sıfırla</button>
  </form>
)
const input = () => page.getByRole("textbox", { name: "Alacaklar" })
const bed = () => document.querySelector<HTMLElement>("[data-slot=values-input]")!
const shown = () => [...document.querySelectorAll<HTMLElement>("[data-value]")].map((one) => one.dataset.value)
const sent = () => new FormData(document.querySelector("form")!).getAll("people")
const paste = (text: string) => {
  const data = new DataTransfer()
  data.setData("text", text)
  input()
    .element()
    .dispatchEvent(new ClipboardEvent("paste", { bubbles: true, cancelable: true, clipboardData: data }))
}

test("Enter and a comma each add what was typed, and the form gets one entry for each", async () => {
  const note = vi.fn()
  await render(<Example onNote={note} />)
  await input().click()
  await userEvent.keyboard("a@x.co{Enter}b c,")
  expect(shown()).toEqual(["a@x.co", "b c"])
  expect(sent()).toEqual(["a@x.co", "b c"])
  expect(note).toHaveBeenLastCalledWith({ kind: "added", values: ["b c"] })
  await expect.element(input()).toHaveValue("")
  await expect.element(input()).toHaveFocus()
})
test("Enter with text does not send the form, and leaving keeps the text as a value", async () => {
  await render(<Example />)
  const submit = vi.fn((event: Event) => event.preventDefault())
  document.querySelector("form")!.addEventListener("submit", submit)
  await input().click()
  await userEvent.keyboard("bir{Enter}iki{Tab}")
  expect(submit).not.toHaveBeenCalled()
  await expect.poll(shown).toEqual(["bir", "iki"])
})
test("a pasted column is parted, each value once", async () => {
  await render(<Example separator={/[\s,;]+/} defaultValue={["a"]} />)
  await input().click()
  paste("b\nc; d\tb  a\n")
  await expect.poll(shown).toEqual(["a", "b", "c", "d"])
})
test("what is there already is not added again, and is told", async () => {
  const note = vi.fn()
  await render(<Example defaultValue={["bir", "iki"]} onNote={note} />)
  await input().click()
  await userEvent.keyboard("bir{Enter}")
  expect(shown()).toEqual(["bir", "iki"])
  expect(note.mock.calls).toEqual([[{ kind: "known", values: ["bir"] }]])
})
test("a click on the empty place writes at the end", async () => {
  await render(<Example defaultValue={["bir"]} />)
  const box = bed().getBoundingClientRect()
  await userEvent.click(bed(), { position: { x: box.width - 8, y: box.height / 2 } })
  await expect.element(input()).toHaveFocus()
})
test.each([
  ["ltr", "{ArrowLeft}", "{ArrowRight}"],
  ["rtl", "{ArrowRight}", "{ArrowLeft}"],
] as const)("the place to type goes between the values in %s", async (dir, back, forth) => {
  await render(
    <DirectionProvider direction={dir}>
      <div dir={dir}>
        <Example defaultValue={["a", "b", "c"]} />
      </div>
    </DirectionProvider>,
  )
  await input().click()
  await userEvent.keyboard(`${back}${back}x{Enter}`)
  await expect.poll(shown).toEqual(["a", "x", "b", "c"])
  await expect.element(input()).toHaveFocus()
  await userEvent.keyboard(`${forth}y{Enter}`)
  await expect.poll(shown).toEqual(["a", "x", "b", "y", "c"])
})
test("a value opens where it lies, by click and by Backspace", async () => {
  await render(<Example defaultValue={["a", "b", "c"]} />)
  await page.getByRole("button", { name: "b düzelt" }).click()
  await expect.element(input()).toHaveValue("b")
  await expect.element(input()).toHaveFocus()
  await userEvent.keyboard("2{Enter}")
  await expect.poll(shown).toEqual(["a", "b2", "c"])
  await userEvent.keyboard("{Backspace}")
  await expect.element(input()).toHaveValue("b2")
})
test("values can be removed one after the other, quickly", async () => {
  const note = vi.fn()
  await render(<Example defaultValue={["a", "b", "c"]} onNote={note} />)
  for (const name of ["a", "b"]) (page.getByRole("button", { name: `${name} çıkar` }).element() as HTMLElement).click()
  await expect.poll(shown).toEqual(["c"])
  expect(note.mock.calls.map(([one]) => one.values)).toEqual([["a"], ["b"]])
})
test("one that cannot be used stays, marked, and says so", async () => {
  await render(<Example mail defaultValue={["a@x.co", "ayse@"]} />)
  await expect.element(page.getByRole("button", { name: "ayse@ düzelt, eksik" })).toBeVisible()
  expect([...document.querySelectorAll<HTMLElement>("[data-wrong]")].map((one) => one.dataset.value)).toEqual(["ayse@"])
})
test("an owner can empty it, a reset brings the first values back, and a disabled one is not sent", async () => {
  const view = await render(<Example value={["a"]} />)
  await view.rerender(<Example value={[]} />)
  await expect.poll(shown).toEqual([])
  await view.unmount()
  const own = await render(<Example defaultValue={["a", "b"]} />)
  await input().click()
  await userEvent.keyboard("c{Enter}")
  await page.getByRole("button", { name: "Sıfırla" }).click()
  await expect.poll(sent).toEqual(["a", "b"])
  await own.rerender(<Example disabled defaultValue={["a", "b"]} />)
  expect(sent()).toEqual([])
  await expect.element(page.getByRole("button", { name: "a çıkar" })).toBeDisabled()
})
test.each(["light", "dark"])("has no accessibility violations in %s", async (theme) => {
  setTheme(theme)
  const { container } = await render(<Example mail invalid defaultValue={["a@x.co", "ayse@"]} />)
  await expect.element(input()).toHaveAttribute("aria-invalid", "true")
  await expect.element(input()).toHaveAccessibleDescription("Biri eksik.")
  await settle()
  await expectNoAxeViolations(container)
})
