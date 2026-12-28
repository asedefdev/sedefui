import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import {
  AnswerClaim,
  AnswerOpinion,
  type AnswerSource,
  AnswerSources,
  AnswerText,
  AnswerValue,
  SourcedAnswer,
} from "./sourced-answer"

const all: AnswerSource[] = [
  {
    id: "list",
    name: "Fatura listesi",
    passage: (
      <>
        42 faturanın günü geçmiş. <mark>Toplamları ₺318.400.</mark> En eskisi 61 gündür bekliyor ve bir kez
        hatırlatıldı.
      </>
    ),
    origin: "Bugün 14.20",
  },
  { id: "past", name: "Ödeme geçmişi", passage: <mark>38 müşteri hep zamanında ödemiş.</mark> },
  { id: "mail", name: "E-posta", passage: <mark>Haftaya kesin yapacağız.</mark> },
]
const changed = all.map((source) =>
  source.id === "list" ? { ...source, changed: "O zamandan beri 1 fatura ödendi" } : source,
)
function Example({
  sources = all,
  refresh,
  value,
  onValueChange,
  width = "w-160",
}: {
  sources?: AnswerSource[]
  refresh?: () => void
  value?: string
  onValueChange?: (id: string) => void
  width?: string
}) {
  return (
    <div className={width}>
      <SourcedAnswer
        sources={sources}
        value={value}
        onValueChange={onValueChange}
        refresh={refresh && { label: "Yanıtı güncelle", onClick: refresh }}
      >
        <AnswerText>
          <AnswerClaim source="list">
            Bu ay 42 fatura gecikti, toplamı <AnswerValue>₺318.400</AnswerValue>.
          </AnswerClaim>{" "}
          <AnswerClaim source={["past", "mail"]}>
            Çoğu müşteri geçen yıl hep zamanında ödemiş ve söz vermiş.
          </AnswerClaim>{" "}
          <AnswerOpinion label="Ajanın yorumu">Telefon daha iyi gelebilir.</AnswerOpinion>
        </AnswerText>
        <AnswerSources label="Kaynaklar" />
      </SourcedAnswer>
    </div>
  )
}
const claim = (name: RegExp) => page.getByRole("button", { name })
const source = (name: string) => page.getByRole("radio", { name })
const shown = () =>
  [...document.querySelectorAll("[data-slot=answer-passage]:not([inert])")].map((passage) =>
    passage.getAttribute("aria-label"),
  )
const shelf = () => document.querySelector<HTMLElement>("[data-slot=answer-sources]")!

test("a click on a sentence shows the passage it rests on", async () => {
  await render(<Example />)
  expect(shown()).toEqual(["Fatura listesi"])
  await claim(/Çoğu müşteri/).click()
  expect(shown()).toEqual(["Ödeme geçmişi"])
  await expect.element(source("Ödeme geçmişi")).toBeChecked()
  await expect.element(claim(/Çoğu müşteri/)).toHaveAttribute("aria-pressed", "true")
  await expect.element(claim(/Bu ay/)).toHaveAttribute("aria-pressed", "false")
})
test("a sentence with several sources goes through them, also with the keyboard", async () => {
  await render(<Example />)
  claim(/Çoğu müşteri/)
    .element()
    .focus()
  await userEvent.keyboard("{Enter}")
  expect(shown()).toEqual(["Ödeme geçmişi"])
  await userEvent.keyboard(" ")
  expect(shown()).toEqual(["E-posta"])
  await userEvent.keyboard("{Enter}")
  expect(shown()).toEqual(["Ödeme geçmişi"])
})
test("pointing at a source lights the sentences that rest on it", async () => {
  await render(<Example />)
  await source("E-posta").hover()
  const lit = () =>
    [...document.querySelectorAll("[data-slot=answer-claim][data-seen]")].map((one) => one.textContent!.slice(0, 5))
  expect(lit()).toEqual(["Çoğu "])
  expect(shown()).toEqual(["Fatura listesi"])
})
test("the sources keep their size, whichever is shown", async () => {
  await render(<Example width="w-80" sources={changed} refresh={() => {}} />)
  await settle()
  const height = shelf().offsetHeight
  for (const name of ["Ödeme geçmişi", "E-posta", "Fatura listesi"]) {
    await source(name).click()
    await settle()
    expect(shelf().offsetHeight, name).toBe(height)
  }
})
test("says that a source has changed, in the sentence and in the source, and offers to write again", async () => {
  const refresh = vi.fn()
  const view = await render(<Example sources={changed} refresh={refresh} />)
  await expect.element(claim(/Bu ay.*Fatura listesi, O zamandan beri 1 fatura ödendi/)).toBeVisible()
  await page.getByRole("button", { name: "Yanıtı güncelle" }).click()
  expect(refresh).toHaveBeenCalledTimes(1)
  const height = shelf().offsetHeight
  await view.rerender(<Example refresh={refresh} />)
  await settle()
  // What faded out still holds its place.
  expect(shelf().offsetHeight).toBe(height)
  expect(page.getByRole("button", { name: "Yanıtı güncelle" }).query()?.closest("[inert]") ?? null).not.toBeUndefined()
  await expect.element(claim(/Bu ay/)).not.toHaveAccessibleName(/ödendi/)
})
test("a mark never stands alone at the start of a line", async () => {
  await render(<Example />)
  const text = document.querySelector<HTMLElement>("[data-slot=answer-text]")!
  for (let width = 180; width < 620; width += 7) {
    text.style.width = `${width}px`
    for (const mark of text.querySelectorAll("[data-slot=answer-mark], [data-slot=answer-opinion] > span")) {
      const box = mark.getBoundingClientRect()
      const before = document.createRange()
      const owner = mark.closest("[data-slot=answer-claim], [data-slot=answer-opinion]")!
      const words = [...owner.childNodes].filter(
        (node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim().replace("\u2060", ""),
      )
      const last = words.at(-1)!
      const end = last.textContent!.trimEnd().replace(/\u2060$/, "").length
      before.setStart(last, end - 1)
      before.setEnd(last, end)
      const word = before.getBoundingClientRect()
      expect(Math.abs((word.top + word.bottom) / 2 - (box.top + box.bottom) / 2), `${width}`).toBeLessThan(8)
    }
  }
})
test("the app can keep the choice, and a source that is gone gives way to the first", async () => {
  const onValueChange = vi.fn()
  const view = await render(<Example value="mail" onValueChange={onValueChange} />)
  expect(shown()).toEqual(["E-posta"])
  await source("Ödeme geçmişi").click()
  expect(onValueChange).toHaveBeenCalledWith("past")
  expect(shown()).toEqual(["E-posta"])
  await view.rerender(<Example value="mail" sources={all.slice(0, 2)} />)
  expect(shown()).toEqual(["Fatura listesi"])
})
test("an answer without sources shows no empty shelf", async () => {
  await render(<Example sources={[]} />)
  expect(shelf()).toBeNull()
})
test("a part outside SourcedAnswer says what is wrong", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {})
  await expect(render(<AnswerSources label="Kaynaklar" />)).rejects.toThrow("inside")
})
test.each(["light", "dark"])("has no accessibility violations in %s", async (theme) => {
  setTheme(theme)
  await render(<Example sources={changed} refresh={() => {}} />)
  await settle()
  await expectNoAxeViolations(document.body)
})
