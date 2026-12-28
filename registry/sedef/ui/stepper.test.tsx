import { expect, test, vi } from "vitest"
import { page } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Stepper, StepperDescription, StepperItem, StepperTitle } from "./stepper"

const example = ({
  width = 900,
  current = 2,
  onSelect,
  orientation,
}: { width?: number; current?: number; onSelect?: () => void; orientation?: "vertical" } = {}) => (
  <div style={{ width }}>
    <Stepper aria-label="Başvuru" progress={`${current} / 4`} orientation={orientation}>
      {["Şirket", "Yetkililer", "Belgeler", "Onay"].map((title, index) => {
        const children = (
          <>
            <StepperTitle>{title}</StepperTitle>
            <StepperDescription>Açıklama</StepperDescription>
          </>
        )
        if (index + 1 < current)
          return (
            <StepperItem key={title} state="done" stateLabel="Tamamlandı" onSelect={onSelect}>
              {children}
            </StepperItem>
          )
        if (index === 2 && current === 2)
          return (
            <StepperItem key={title} state="error" stateLabel="Eksik var">
              {children}
            </StepperItem>
          )
        return (
          <StepperItem key={title} state={index + 1 === current ? "current" : "upcoming"}>
            {children}
          </StepperItem>
        )
      })}
    </Stepper>
  </div>
)
const places = () => [...document.querySelectorAll<HTMLElement>("[data-slot=stepper-place]")]
const items = () => [...document.querySelectorAll<HTMLElement>("[data-slot=stepper-item]")]

test("marks the current step, and says done and error in words", async () => {
  await render(example())
  expect(items().map((item) => item.getAttribute("aria-current"))).toEqual([null, "step", null, null])
  expect(items().map((item) => item.textContent!.includes("Tamamlandı"))).toEqual([true, false, false, false])
  expect(items()[2]!.textContent).toContain("Eksik var")
  await expect.element(page.getByRole("list", { name: "Başvuru" })).toBeVisible()
})
test("only steps with onSelect are buttons, named by their title and state", async () => {
  const onSelect = vi.fn()
  await render(example({ current: 3, onSelect }))
  expect(document.querySelectorAll("button")).toHaveLength(2)
  await page.getByRole("button", { name: /Şirket.*Tamamlandı/ }).click()
  expect(onSelect).toHaveBeenCalledOnce()
})
test("in a narrow container every step keeps its place, and the current one is named beneath", async () => {
  await render(example({ width: 320 }))
  expect(places().every((place) => place.offsetWidth > 24)).toBe(true)
  expect(named()).toEqual([false, true, false, false])
  const number = getComputedStyle(places()[1]!.querySelector("[aria-hidden] > span")!, "::before")
  expect(number.content).toContain("counter")
  await expect.element(page.getByText("2 / 4")).toBeVisible()
  expect(page.getByText("2 / 4").element().getBoundingClientRect().width).toBeGreaterThan(10)
  const box = document.querySelector("[data-slot=stepper]")!
  expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
})
const narrow = (steps: { state: "done" | "error"; current?: boolean }[]) => (
  <div style={{ width: 320 }}>
    <Stepper aria-label="Başvuru" progress="2 / 3">
      {steps.map((step, index) => (
        <StepperItem key={index} {...step} stateLabel="Durum">
          <StepperTitle>Adım {index + 1}</StepperTitle>
        </StepperItem>
      ))}
      <StepperItem state="upcoming">
        <StepperTitle>Son adım</StepperTitle>
      </StepperItem>
    </Stepper>
  </div>
)
/** Whose name stands beneath the bed. */
const named = () =>
  items().map((item) => getComputedStyle(item.querySelector("[data-slot=stepper-detail]")!).opacity === "1")
test("the current step can have an error or be done, and keeps its name in a narrow container", async () => {
  const screen = await render(narrow([{ state: "done" }, { state: "error", current: true }]))
  expect(items().map((item) => item.getAttribute("aria-current"))).toEqual([null, "step", null])
  expect(named()).toEqual([false, true, false])
  await screen.rerender(narrow([{ state: "done", current: true }, { state: "error" }]))
  await settle()
  expect(named()).toEqual([true, false, false])
})
test("when no step is marked as current, a narrow container still names one", async () => {
  const screen = await render(narrow([{ state: "done" }, { state: "error" }]))
  expect(named()).toEqual([false, true, false])
  await screen.rerender(narrow([{ state: "done" }, { state: "done" }]))
  await settle()
  expect(named()).toEqual([false, false, true])
})
test("a vertical one shows every step in a narrow container too", async () => {
  await render(example({ width: 320, orientation: "vertical" }))
  expect(places().every((place) => place.offsetWidth > 200)).toBe(true)
  await expect.element(page.getByText("Yetkililer").first()).toBeVisible()
})
test.each([undefined, "vertical"] as const)("the plate reaches as far as the work has got, %s", async (orientation) => {
  const screen = await render(example({ current: 1, orientation }))
  const reach = () => {
    const [plate, bed] = [document.querySelector("[data-under]")!, document.querySelector("ol")!].map((one) =>
      one.getBoundingClientRect(),
    )
    return orientation ? plate!.height / bed!.height : plate!.width / bed!.width
  }
  expect(reach()).toBeGreaterThan(0.2)
  expect(reach()).toBeLessThan(0.3)
  await screen.rerender(example({ current: 3, orientation }))
  await settle()
  expect(reach()).toBeGreaterThan(0.7)
  expect(reach()).toBeLessThan(0.8)
})
test("the stepper keeps its height when a step is done", async () => {
  const screen = await render(example({ current: 1 }))
  const height = () => document.querySelector("[data-slot=stepper]")!.getBoundingClientRect().height
  const before = height()
  await screen.rerender(example({ current: 3 }))
  expect(height()).toBe(before)
  await settle()
  expect(height()).toBe(before)
})
test("a long title wraps inside its column", async () => {
  await render(
    <div style={{ width: 500 }}>
      <Stepper aria-label="Başvuru" progress="1 / 3">
        {["Değerlendirme komisyonunun onaylaması", "Muvaffakiyetsizleştiriciler", "Işık"].map((title) => (
          <StepperItem key={title} state="upcoming">
            <StepperTitle>{title}</StepperTitle>
          </StepperItem>
        ))}
      </Stepper>
    </div>,
  )
  const box = document.querySelector("[data-slot=stepper]")!
  expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  const screen = await render(example({ onSelect: () => {} }))
  await settle()
  await expectNoAxeViolations(screen.container)
})
