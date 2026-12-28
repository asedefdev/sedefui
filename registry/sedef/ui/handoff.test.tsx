import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Handoff, HandoffActions, HandoffNote, HandoffPlace, HandoffSentence, HandoffTerm } from "./handoff"
import { PromptArea, PromptBar, PromptInput, PromptSend } from "./prompt-area"

const who = [
  { value: "stock", label: "Stok", note: "Sayım" },
  { value: "words", label: "Çeviri", note: "Metin" },
]
const how = [
  { value: "read", label: "Yalnızca okusun", text: "yalnızca okusun" },
  { value: "draft", label: "Taslak hazırlasın", text: "taslak hazırlasın" },
]
const notes: Record<string, string> = { read: "Hiçbir şeyi değiştirmez.", draft: "Sen bakmadan yayına çıkmaz." }
interface Terms {
  who: string
  how: string
}
function Example({
  onHandoff = () => {},
  onCancel = () => {},
  variant,
}: {
  onHandoff?: (terms: Terms) => void
  onCancel?: () => void
  variant?: "bed"
}) {
  const [terms, setTerms] = React.useState<Terms>({ who: "stock", how: "read" })
  return (
    <Handoff variant={variant} label="İşi devret" onHandoff={() => onHandoff(terms)} onCancel={onCancel}>
      <HandoffSentence>
        Bu işi{" "}
        <HandoffTerm
          label="Kim yapsın"
          options={who}
          value={terms.who}
          onValueChange={(who) => setTerms({ ...terms, who })}
        />{" "}
        yapsın,{" "}
        <HandoffTerm
          label="Ne yapabilsin"
          options={how}
          value={terms.how}
          onValueChange={(how) => setTerms({ ...terms, how })}
        />
        .
      </HandoffSentence>
      <HandoffNote>{notes[terms.how]}</HandoffNote>
      <HandoffActions confirmLabel="Devret" cancelLabel="Vazgeç" onCancel={onCancel} />
    </Handoff>
  )
}
function Place({ onHandoff }: { onHandoff?: () => void }) {
  const [open, setOpen] = React.useState(false)
  return (
    <div className="w-96">
      <button type="button" onClick={() => setOpen(true)}>
        Aç
      </button>
      <HandoffPlace
        open={open}
        instead={
          <PromptArea onSend={() => {}}>
            <PromptInput label="Mesaj" />
            <PromptBar>
              <PromptSend label="Gönder" />
            </PromptBar>
          </PromptArea>
        }
      >
        <Example
          onCancel={() => setOpen(false)}
          onHandoff={() => {
            onHandoff?.()
            setOpen(false)
          }}
        />
      </HandoffPlace>
    </div>
  )
}
const term = (name: string) => page.getByRole("button", { name })
const place = () => document.querySelector<HTMLElement>("[data-slot=handoff-place]")!

test("a word of the sentence is changed in its place, and the note says what that means", async () => {
  const onHandoff = vi.fn()
  await render(<Example onHandoff={onHandoff} />)
  await expect.element(page.getByText("Hiçbir şeyi değiştirmez.")).toBeVisible()
  await term("Ne yapabilsin: yalnızca okusun").click()
  await page.getByRole("menuitemradio", { name: "Taslak hazırlasın" }).click()
  await expect.element(term("Ne yapabilsin: taslak hazırlasın")).toBeVisible()
  await expect.element(page.getByText("Sen bakmadan yayına çıkmaz.")).toBeVisible()
  await expect.poll(() => document.querySelector("[role=menu]")).toBeNull()
  await page.getByRole("button", { name: "Devret", exact: true }).click()
  expect(onHandoff).toHaveBeenCalledExactlyOnceWith({ who: "stock", how: "draft" })
})
test("a term does not send the form, and Enter on the button does", async () => {
  const onHandoff = vi.fn()
  await render(<Example onHandoff={onHandoff} />)
  await userEvent.keyboard("{Tab}{Enter}")
  await expect.element(page.getByRole("menu")).toBeVisible()
  expect(onHandoff).not.toHaveBeenCalled()
  await userEvent.keyboard("{Escape}")
  await expect.poll(() => document.querySelector("[role=menu]")).toBeNull()
  page.getByRole("button", { name: "Devret", exact: true }).element().focus()
  await userEvent.keyboard("{Enter}")
  expect(onHandoff).toHaveBeenCalledOnce()
})
test("Escape cancels, but in an open menu it only closes the menu", async () => {
  const onCancel = vi.fn()
  await render(<Example onCancel={onCancel} />)
  await term("Kim yapsın: Stok").click()
  await expect.element(page.getByRole("menu")).toBeVisible()
  await userEvent.keyboard("{Escape}")
  await expect.poll(() => document.querySelector("[role=menu]")).toBeNull()
  expect(onCancel).not.toHaveBeenCalled()
  await settle()
  await expect.element(term("Kim yapsın: Stok")).toHaveFocus()
  await userEvent.keyboard("{Escape}")
  expect(onCancel).toHaveBeenCalledOnce()
})
test("it takes the place of the prompt, with the focus, and gives both back", async () => {
  await render(<Place />)
  const input = page.getByRole("textbox", { name: "Mesaj" })
  await input.fill("Yarım kalan")
  await settle()
  const low = place().offsetHeight
  await page.getByRole("button", { name: "Aç" }).click()
  await expect.element(term("Kim yapsın: Stok")).toHaveFocus()
  await expect.poll(() => place().offsetHeight).toBeGreaterThan(low)
  expect(input.element().closest("[inert]")).not.toBeNull()
  await userEvent.keyboard("{Escape}")
  await expect.element(page.getByRole("button", { name: "Aç" })).toHaveFocus()
  await expect.poll(() => place().offsetHeight).toBe(low)
  await expect.element(input).toHaveValue("Yarım kalan")
  expect(document.querySelector("[data-slot=handoff]")!.closest("[inert]")).not.toBeNull()
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  const screen = await render(<Example />)
  await settle()
  await expectNoAxeViolations(screen.container)
})

test.each(["light", "dark"] as const)("in a card it is a flat bed, and its words are plates, in %s", async (theme) => {
  setTheme(theme)
  await render(
    <div className="w-96 rounded-3xl bg-card p-2">
      <Example variant="bed" />
    </div>,
  )
  await settle()
  const [form, word] = ["handoff", "handoff-term"].map((name) =>
    getComputedStyle(document.querySelector(`[data-slot=${name}]`)!),
  ) as [CSSStyleDeclaration, CSSStyleDeclaration]
  expect(form.boxShadow).toBe("none")
  expect(word.boxShadow).not.toBe("none")
  expect(word.backgroundColor).not.toBe(form.backgroundColor)
  await expectNoAxeViolations(document.body)
})
