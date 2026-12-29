import * as React from "react"
import { beforeEach, expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { AskTemplate, AskTemplateMaker, type AskTemplateProps } from "./ask-template"

const onAsk = vi.fn()
const onKeep = vi.fn()
beforeEach(() => void vi.resetAllMocks())
function Example(props: Partial<AskTemplateProps>) {
  const [value, setValue] = React.useState<Record<string, string>>({})
  return (
    <AskTemplate
      sentence="{ay} ayında {tedarikçi} fiyatlarını karşılaştır{not}."
      blanks={[
        { id: "tedarikçi", name: "tedarikçi" },
        { id: "ay", name: "ay", options: ["Kasım", "Aralık"] },
        { id: "not", name: "not", optional: true },
      ]}
      value={value}
      onValueChange={setValue}
      onAsk={onAsk}
      labels={{ ask: "Ledger'a sor", missing: (names) => `Eksik: ${names.join(", ")}`, ready: "Eksik yok" }}
      {...props}
    />
  )
}
const Maker = ({ text = "Kaya Nakliye için mayıs faturalarını listele, eksikleri yaz." }) => (
  <AskTemplateMaker
    text={text}
    onKeep={onKeep}
    labels={{ how: "Değişen kelimelere basın", count: (count) => `${count} boşluk`, keep: "Şablon yap" }}
  />
)
const ask = page.getByRole("button", { name: "Ledger'a sor" })
const wordOf = (name: string) => page.getByRole("button", { name, exact: true })

test("what is missing is said in the order of the sentence, without what is optional", async () => {
  await render(<Example />)
  await expect.element(page.getByRole("status")).toHaveTextContent("Eksik: ay, tedarikçi")
})
test("asking too early goes to the first empty blank, and sends nothing", async () => {
  await render(<Example />)
  await ask.click()
  await expect.element(page.getByRole("button", { name: "ay", exact: true })).toHaveFocus()
  expect(onAsk).not.toHaveBeenCalled()
})
test("it is filled in where it stands, and Enter sends the whole sentence", async () => {
  await render(<Example />)
  await page.getByRole("button", { name: "ay", exact: true }).click()
  await page.getByRole("menuitem", { name: "Aralık" }).click()
  await expect.element(page.getByRole("button", { name: "ay: Aralık" })).toBeVisible()
  await page.getByRole("textbox", { name: "tedarikçi" }).fill("Kaya {ay}")
  await expect.element(page.getByRole("status")).toHaveTextContent("Eksik yok")
  await userEvent.keyboard("{Enter}")
  expect(onAsk).toHaveBeenCalledExactlyOnceWith("Aralık ayında Kaya {ay} fiyatlarını karşılaştır.")
})
test("while it is sent, it cannot be sent twice", async () => {
  onAsk.mockReturnValue(new Promise(() => {}))
  await render(<Example sentence="Raporu gönder" blanks={[]} />)
  await ask.click()
  await expect.element(ask).toHaveAttribute("aria-busy", "true")
  await userEvent.keyboard("{Enter}")
  expect(onAsk).toHaveBeenCalledOnce()
})
test("words that are pressed become blanks, and those side by side one", async () => {
  await render(<Maker />)
  await wordOf("Kaya").click()
  await wordOf("Nakliye").click()
  await wordOf("mayıs").click()
  await expect.element(page.getByRole("status")).toHaveTextContent("2 boşluk")
  await page.getByRole("button", { name: "Şablon yap" }).click()
  expect(onKeep).toHaveBeenCalledExactlyOnceWith({
    sentence: "{1} için {2} faturalarını listele, eksikleri yaz.",
    blanks: [
      { id: "1", name: "Kaya Nakliye" },
      { id: "2", name: "mayıs" },
    ],
  })
})
test.each(["ltr", "rtl"] as const)("the keyboard goes from word to word and takes several, %s", async (dir) => {
  await render(
    <div dir={dir}>
      <Maker />
    </div>,
  )
  const [on, back] = dir === "ltr" ? ["ArrowRight", "ArrowLeft"] : ["ArrowLeft", "ArrowRight"]
  wordOf("Kaya").element().focus()
  await userEvent.keyboard(`{${on}}{${on}}{${back}}`)
  await expect.element(wordOf("Nakliye")).toHaveFocus()
  await userEvent.keyboard(`{Shift>}{${on}}{/Shift}`)
  await expect.element(wordOf("Nakliye")).toHaveAttribute("aria-pressed", "true")
  await expect.element(wordOf("için")).toHaveAttribute("aria-pressed", "true")
  await userEvent.keyboard(" ")
  await expect.element(wordOf("için")).toHaveAttribute("aria-pressed", "false")
})
test("a pull across words takes them all, and Escape gives it up", async () => {
  await render(<Maker />)
  const from = wordOf("Kaya").element()
  const at = (element: Element) => {
    const box = element.getBoundingClientRect()
    return { clientX: box.left + box.width / 2, clientY: box.top + box.height / 2 }
  }
  const fire = (name: string, on: EventTarget, place: Element) =>
    on.dispatchEvent(
      new PointerEvent(name, { bubbles: true, pointerId: 1, pointerType: "mouse", button: 0, ...at(place) }),
    )
  fire("pointerdown", from, from)
  fire("pointermove", window, wordOf("için").element())
  await expect.element(wordOf("Nakliye")).toHaveAttribute("aria-pressed", "true")
  await userEvent.keyboard("{Escape}")
  await expect.element(wordOf("Nakliye")).toHaveAttribute("aria-pressed", "false")
  fire("pointerdown", from, from)
  fire("pointermove", window, wordOf("için").element())
  fire("pointerup", window, wordOf("için").element())
  await expect.element(wordOf("için")).toHaveAttribute("aria-pressed", "true")
  await expect.element(page.getByRole("status")).toHaveTextContent("1 boşluk")
})
test("another text begins without blanks", async () => {
  const { rerender } = await render(<Maker />)
  await wordOf("Kaya").click()
  await rerender(<Maker text="Kaya için yaz" />)
  await expect.element(wordOf("Kaya")).toHaveAttribute("aria-pressed", "false")
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  await render(
    <main>
      <Example />
      <Maker />
    </main>,
  )
  await wordOf("mayıs").click()
  await settle()
  await expectNoAxeViolations(document.body)
})
