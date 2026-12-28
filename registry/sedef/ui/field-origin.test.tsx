import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { cleanup, render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Field, FieldLabel } from "./field"
import {
  FieldOrigin,
  FieldOriginActions,
  FieldOriginLater,
  FieldOriginSource,
  FieldOriginSummary,
  type OriginState,
} from "./field-origin"
import { Input } from "./input"

const words: Record<OriginState, string> = {
  suggested: "Agent önerdi",
  accepted: "Kabul edildi",
  edited: "Siz değiştirdiniz",
  reverted: "Geri alındı",
}
function Example({
  initial = "suggested",
  needsReview,
  later = false,
}: {
  initial?: OriginState
  needsReview?: boolean
  later?: boolean
}) {
  const [state, setState] = React.useState(initial)
  return (
    <Field>
      <FieldLabel>Vade</FieldLabel>
      <FieldOrigin state={state} stateLabel={words[state]} needsReview={needsReview}>
        <Input defaultValue="45 gün" onChange={() => setState("edited")} />
        <FieldOriginSource href="#madde-4">Sözleşme, madde 4</FieldOriginSource>
        <FieldOriginActions
          acceptLabel="Kabul et"
          revertLabel="Geri al"
          onAccept={() => setState("accepted")}
          onRevert={() => setState("reverted")}
        />
        {later && (
          <FieldOriginLater takeLabel="Bunu kullan" dismissLabel="Kapat" onTake={() => {}} onDismiss={() => {}}>
            Yeni öneri: 60 gün
          </FieldOriginLater>
        )}
      </FieldOrigin>
    </Field>
  )
}
const origin = () => document.querySelector<HTMLElement>("[data-slot=field-origin]")!
const input = () => page.getByRole("textbox", { name: "Vade" })
/** It keeps its place, but no key, pointer or screen reader gets to it. */
function expectOutOfReach(element: Element) {
  const before = document.activeElement
  ;(element as HTMLElement).focus()
  expect(document.activeElement).toBe(before)
}
const height = () => document.querySelector("[data-slot=field]")!.getBoundingClientRect().height

test("the description of the control names its state and source", async () => {
  await render(<Example />)
  await expect.element(input()).toHaveAccessibleDescription(/Agent önerdi.*Sözleşme, madde 4/)
  await expect.element(page.getByRole("link", { name: "Sözleşme, madde 4" })).toHaveAttribute("href", "#madde-4")
})
test("a suggestion that arrives while the person is in the field does not take the focus away", async () => {
  const example = (state?: OriginState) => (
    <Field>
      <FieldLabel>Vade</FieldLabel>
      <FieldOrigin state={state} stateLabel={state && words[state]}>
        <Input defaultValue="30 gün" />
        {state && <FieldOriginSource>Sözleşme, madde 4</FieldOriginSource>}
      </FieldOrigin>
    </Field>
  )
  const screen = await render(example())
  expect(origin().dataset.agentMark).toBe("off")
  await input().click()
  const before = document.activeElement
  await screen.rerender(example("suggested"))
  expect(document.activeElement).toBe(before)
  expect(origin().dataset.agentMark).toBe("on")
})
test.each(["edited", "reverted"] as const)("a value that is %s is not said to come from the source", async (state) => {
  await render(<Example initial={state} />)
  await expect.element(input()).toHaveAccessibleDescription(expect.stringContaining(words[state]))
  await expect.element(input()).not.toHaveAccessibleDescription(expect.stringContaining("Sözleşme"))
  expectOutOfReach(document.querySelector("a")!)
})
test("the mark is on only for suggested, and fades when accepted", async () => {
  await render(<Example />)
  await settle()
  const fill = () => getComputedStyle(origin().querySelector("[data-slot=input]")!).backgroundColor
  const proposed = fill()
  expect(origin().dataset.agentMark).toBe("on")
  const fading = new Promise((resolve) =>
    origin().addEventListener("transitionrun", (event) => {
      if (event.propertyName === "background-color") resolve(event)
    }),
  )
  await page.getByRole("button", { name: "Kabul et" }).click()
  expect(origin().dataset.agentMark).toBe("off")
  await fading
  await settle()
  expect(fill()).not.toBe(proposed)
})
test.each(["Kabul et", "Geri al"])("after %s the field does not move, and the focus is in it", async (name) => {
  await render(<Example />)
  const before = height()
  ;(page.getByRole("button", { name }).element() as HTMLElement).focus()
  await userEvent.keyboard("{Enter}")
  expect(height()).toBe(before)
  await settle()
  expect(height()).toBe(before)
  expect(document.activeElement).toBe(input().element())
  expectOutOfReach(page.getByRole("button", { name }).element())
})
test("typing turns the mark off and keeps the focus and the height", async () => {
  await render(<Example />)
  const before = height()
  await userEvent.type(input(), "!")
  expect(origin().dataset.agentMark).toBe("off")
  expect(document.activeElement).toBe(input().element())
  expect(height()).toBe(before)
})
test("a field that needs review says so with more than a color", async () => {
  await render(<Example needsReview />)
  expect(origin().dataset.needsReview).toBe("")
  const shown = () =>
    [...document.querySelectorAll("[data-slot=field-origin-source] svg")]
      .filter((icon) => getComputedStyle(icon).opacity === "1")
      .map((icon) => icon.innerHTML)
  const warning = shown()
  expect(warning).toHaveLength(1)
  await cleanup()
  await render(<Example />)
  expect(shown()).not.toEqual(warning)
})
test("a later proposal is offered below, and never takes the place of the value", async () => {
  await render(<Example initial="edited" later />)
  await expect.element(page.getByText("Yeni öneri: 60 gün")).toBeVisible()
  await expect.element(page.getByRole("button", { name: "Bunu kullan" })).toBeVisible()
  await expect.element(input()).toHaveValue("45 gün")
})
test("the summary announces its text politely, and its action goes away without moving anything", async () => {
  const onClick = vi.fn()
  const example = (count: number) => (
    <FieldOriginSummary count={count} action={{ label: "Kalanları kabul et", onClick }}>
      {count ? `${count} alan bakılmayı bekliyor` : "Bütün alanlara bakıldı"}
    </FieldOriginSummary>
  )
  const screen = await render(example(2))
  await expect.element(page.getByRole("status")).toHaveTextContent("2 alan bakılmayı bekliyor")
  const box = () => document.querySelector("[data-slot=field-origin-summary]")!.getBoundingClientRect().height
  const before = box()
  await page.getByRole("button", { name: "Kalanları kabul et" }).click()
  expect(onClick).toHaveBeenCalledOnce()
  await screen.rerender(example(0))
  expect(box()).toBe(before)
  await expect.element(page.getByRole("status")).toHaveTextContent("Bütün alanlara bakıldı")
  expectOutOfReach(page.getByRole("button").element())
})
test("fits a small screen", async () => {
  await render(
    <div style={{ width: 280 }}>
      <Example needsReview later />
    </div>,
  )
  const box = document.querySelector("[data-slot=field]")!
  expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  const screen = await render(
    <>
      <FieldOriginSummary count={1} action={{ label: "Kalanları kabul et", onClick: () => {} }}>
        1 alan
      </FieldOriginSummary>
      <Example needsReview later />
    </>,
  )
  await settle()
  await expectNoAxeViolations(screen.container)
})
