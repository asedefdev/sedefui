import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Avatar, AvatarFallback } from "./avatar"
import { applySuggestion, SuggestedText, type Suggestion, Suggestions, type SuggestionsLabels } from "./suggestions"

const labels: SuggestionsLabels = {
  title: (count) => `${count} öneri`,
  accept: "Kabul et",
  refuse: "Geri çevir",
  previous: "Önceki",
  next: "Sonraki",
  position: (at, count) => `${at} / ${count}`,
  change: (old, next) => `“${old}” yerine “${next}”`,
}
const text = "Ürünü 30 gün içinde geri gönderebilirsin.\n\nParan karta iade edilir. Kargo koduyla gönder."
const ideas: Suggestion[] = [
  {
    id: "days",
    old: "Ürünü 30 gün içinde geri gönderebilirsin.",
    new: "Ürünü 14 gün içinde geri gönderebilirsin.",
    why: "Koşullar 14 gün diyor.",
    source: "Madde 4",
  },
  { id: "money", old: "Paran karta iade edilir.", new: "Paran kartına döner.", why: "Daha kısa." },
]
function Letter({ dir, onAnswer }: { dir?: "rtl"; onAnswer?: (id: string, isYes: boolean) => void }) {
  const [now, setNow] = React.useState({ text, open: ideas })
  const [value, setValue] = React.useState<string | null>("days")
  const answer = (one: Suggestion, isYes: boolean) => {
    const open = now.open.filter((other) => other !== one)
    onAnswer?.(one.id, isYes)
    setNow({ text: isYes ? applySuggestion(now.text, one) : now.text, open })
    setValue(open[0]?.id ?? null)
  }
  return (
    <div dir={dir} className="flex w-96 flex-col gap-4 bg-card p-4">
      <SuggestedText text={now.text} suggestions={now.open} value={value} onValueChange={setValue} />
      <Suggestions
        suggestions={now.open}
        value={value}
        onValueChange={setValue}
        onAccept={(one) => answer(one, true)}
        onRefuse={(one) => answer(one, false)}
        face={
          <Avatar kind="agent" size="sm">
            <AvatarFallback>E</AvatarFallback>
          </Avatar>
        }
        labels={labels}
      />
    </div>
  )
}
const marks = (tag: "del" | "ins") =>
  [...document.querySelectorAll(`[data-slot=suggested-text] ${tag}`)].map((one) => one.textContent)
const card = () => document.querySelector<HTMLElement>("[data-slot=suggestions]")!
const words = () => document.querySelector("[data-slot=suggested-text]")!.children[1]!.textContent

test("marks only the words that change", async () => {
  await render(<Letter />)
  expect(marks("del")).toEqual(["30", "karta iade edilir."])
  expect(marks("ins")).toEqual(["14", "kartına döner."])
})
test("a yes changes the text, a no leaves it, and the next one comes", async () => {
  const onAnswer = vi.fn()
  await render(<Letter onAnswer={onAnswer} />)
  await page.getByRole("button", { name: "Kabul et" }).click()
  await expect.element(page.getByText("Daha kısa.")).toBeVisible()
  expect(words()).toContain("Ürünü 14 gün")
  await page.getByRole("button", { name: "Geri çevir" }).click()
  expect(onAnswer.mock.calls).toEqual([
    ["days", true],
    ["money", false],
  ])
  expect(words()).toBe(text.replace("30", "14"))
  await expect.poll(() => card().inert).toBe(true)
})
test("the buttons stay where they are from one suggestion to the next", async () => {
  await render(<Letter />)
  await settle()
  const top = () =>
    Math.round(
      page.getByRole("button", { name: "Kabul et" }).element().getBoundingClientRect().bottom -
        card().getBoundingClientRect().bottom,
    )
  const before = top()
  await page.getByRole("button", { name: "Sonraki" }).click()
  await settle()
  expect(top()).toBe(before)
  await expect.element(page.getByText("2 / 2")).toBeVisible()
})
test("a click on the words opens their suggestion, and the bed lies under them", async () => {
  await render(<Letter />)
  await userEvent.click(page.getByText("kartına döner."))
  await expect.element(page.getByText("Daha kısa.")).toBeVisible()
  await settle()
  const own = document.querySelector("[data-suggestion=money]")!.getBoundingClientRect()
  const bed = [...document.querySelectorAll<HTMLElement>("[data-slot=suggested-text] > div:first-child > *")]
    .find((one) => one.hasAttribute("data-on"))!
    .getBoundingClientRect()
  expect(bed.top).toBeLessThanOrEqual(own.top + 2)
  expect(document.querySelector("[data-suggestion=money] ins")!.hasAttribute("data-on")).toBe(true)
})
test("a text that gets narrower is never wider than its place, also while the bed is on its way", async () => {
  await render(
    <div id="pane" className="overflow-x-auto p-4" style={{ width: 600 }}>
      <SuggestedText text={text} suggestions={ideas} value="days" />
    </div>,
  )
  await settle()
  const pane = document.getElementById("pane")!
  pane.style.width = "240px"
  for (let frames = 0; frames < 20; frames++) {
    expect(pane.scrollWidth).toBe(240)
    await new Promise(requestAnimationFrame)
  }
})
test("says a note while somebody looks, without the buttons", async () => {
  await render(
    <div className="w-96">
      <Suggestions
        suggestions={ideas}
        value={null}
        note="Cümleye bakıyor"
        onValueChange={() => {}}
        onAccept={() => {}}
        onRefuse={() => {}}
        face={null}
        labels={labels}
      />
    </div>,
  )
  await expect.element(page.getByText("Cümleye bakıyor")).toBeVisible()
  expect(
    page
      .getByRole("button")
      .elements()
      .every((one) => one.closest("[inert]")),
  ).toBe(true)
})
test.each([
  ["light", undefined],
  ["dark", undefined],
  ["light", "rtl"],
] as const)("is accessible in %s, dir=%s", async (theme, dir) => {
  setTheme(theme)
  const { container } = await render(<Letter dir={dir} />)
  await settle()
  await expectNoAxeViolations(container)
})
