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

type Work = "working" | "stopped" | "offline" | "done"
const long = (state: Work, more: { time?: string; log?: string } = {}) => (
  <div style={{ width: 320 }}>
    <Stepper aria-label="Hazırlık" progress="1 / 2" orientation="vertical">
      <StepperItem
        state={state}
        stateLabel={{ working: "Sürüyor", stopped: "Durduruldu", offline: "Bağlantı yok", done: "Bitti" }[state]}
        {...(more.time ? { time: more.time } : { since: began, locale: "tr-TR" })}
        details={more.log ?? "14:02 ana sayfa"}
        detailsLabel="Günlük"
      >
        <StepperTitle>Kopya kuruluyor</StepperTitle>
      </StepperItem>
      <StepperItem state="upcoming" time="5 dk">
        <StepperTitle>Karşılaştırılacak</StepperTitle>
      </StepperItem>
    </Stepper>
  </div>
)
let began = Date.now()
const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot=${name}]`)!
const light = () => getComputedStyle(slot("stepper-ring"), "::after")

test("light goes round the step that is being done, and stands still without a connection", async () => {
  const screen = await render(long("working"))
  await settle()
  expect(items()[0]!.getAttribute("aria-current")).toBe("step")
  expect(light().animationPlayState).toBe("running")
  await screen.rerender(long("offline"))
  await expect.poll(() => light().animationPlayState).toBe("paused")
  expect(items()[0]!.getAttribute("aria-current")).toBe("step")
  await expect.element(page.getByText("Bağlantı yok")).toBeVisible()
  await screen.rerender(long("done", { time: "4:12" }))
  await settle()
  expect(light().opacity).toBe("0")
  expect(items()[0]!.getAttribute("aria-current")).toBeNull()
})
test("the time counts while the step is working, and stays when it is stopped", async () => {
  began = Date.now() - 3_725_000
  const screen = await render(long("working"))
  const time = () => slot("stepper-time").textContent!
  const first = time()
  expect(first).toMatch(/^1:02:0\d$/)
  await expect.poll(time, { timeout: 3000 }).not.toBe(first)
  await screen.rerender(long("stopped"))
  await settle()
  const last = time()
  await new Promise((done) => setTimeout(done, 1200))
  expect(time()).toBe(last)
})
test("a step with details opens them in place, and a log stays at its end until somebody scrolls", async () => {
  const lines = (count: number) => Array.from({ length: count }, (_, index) => `satır ${index}`).join("\n")
  const screen = await render(long("working", { log: lines(60) }))
  const button = page.getByRole("button", { name: /Kopya kuruluyor.*Günlük/ })
  await expect.element(button).toHaveAttribute("aria-expanded", "false")
  const height = items()[0]!.offsetHeight
  await button.click()
  await settle()
  await expect.element(button).toHaveAttribute("aria-expanded", "true")
  expect(items()[0]!.offsetHeight).toBeGreaterThan(height + 100)
  const log = page.getByRole("region", { name: "Günlük" }).element()
  const below = () => log.scrollHeight - log.scrollTop - log.clientHeight
  expect(below()).toBeLessThan(2)
  await screen.rerender(long("working", { log: lines(80) }))
  await expect.poll(below).toBeLessThan(2)
  log.scrollTop = 0
  await new Promise(requestAnimationFrame)
  await screen.rerender(long("working", { log: lines(90) }))
  await new Promise(requestAnimationFrame)
  expect(log.scrollTop).toBe(0)
  // The plate lies under all of it.
  await settle()
  expect(document.querySelector<HTMLElement>("[data-under]")!.offsetHeight).toBe(items()[0]!.offsetHeight)
})
test("the way to the next step fills when one is done, and times stand one under the other", async () => {
  const screen = await render(long("working"))
  const filled = () => getComputedStyle(slot("stepper-way"), "::before").scale
  expect(filled()).toBe("1 0")
  await screen.rerender(long("done", { time: "4:12" }))
  await settle()
  expect(["1", "none"]).toContain(filled())
  const ends = [...document.querySelectorAll("[data-slot=stepper-time]")].map(
    (one) => one.getBoundingClientRect().right,
  )
  expect(ends[0]).toBeCloseTo(ends[1]!, 0)
  const box = slot("stepper")
  expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
})
test.each(["light", "dark"])("long work has no axe violations in %s", async (theme) => {
  setTheme(theme)
  const screen = await render(long("offline"))
  await page.getByRole("button").click()
  await settle()
  await expectNoAxeViolations(screen.container)
})
