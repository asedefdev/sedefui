import { afterEach, expect, test, vi } from "vitest"
import { page } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { TimeLeft } from "./time-left"

const now = Date.parse("2027-01-12T10:00:00Z")
const at = (seconds: number) => ({
  start: now - 36e5,
  end: now + seconds * 1000,
  now,
  locale: "tr-TR",
  labels: { left: "kaldı", soon: "az kaldı", over: "Süre doldu" },
})
const root = () => document.querySelector<HTMLElement>("[data-slot=time-left]")!
const text = () => page.getByRole("timer")
afterEach(() => {
  vi.useRealTimers()
})

test.each([
  [2 * 86400 + 3600, "2 gün 1 sa", "left"],
  [23760, "6 sa 36 dk", "left"],
  [3600, "60:00", "left"],
  [301, "05:01", "left"],
  [300, "05:00", "soon"],
  [0, "00:00", "over"],
  [-50, "00:00", "over"],
])("%s seconds are said as %s", async (seconds, said, state) => {
  await render(<TimeLeft {...at(seconds)} />)
  await expect.element(text()).toHaveTextContent(said)
  expect(root().dataset.state).toBe(state)
})
test("it counts by itself, and says what happened when it is up", async () => {
  vi.useFakeTimers({ now, toFake: ["Date", "setTimeout", "clearTimeout"] })
  await render(
    <TimeLeft {...at(2)} now={undefined} after="Ajan bekliyor.">
      Yanıt gelmezse ajan bekler.
    </TimeLeft>,
  )
  await expect.element(text()).toHaveTextContent("00:02")
  await expect.element(page.getByText("Yanıt gelmezse ajan bekler.")).toBeInTheDocument()
  await vi.advanceTimersByTimeAsync(2000)
  await expect.element(text()).toHaveTextContent("00:00")
  await expect.element(page.getByText("Ajan bekliyor.")).toBeInTheDocument()
  await expect.element(page.getByRole("status")).toHaveTextContent("Süre doldu")
})
test("only the words are read out, not every second", async () => {
  await render(<TimeLeft {...at(400)} />)
  expect(page.getByRole("status").element().textContent).toBe("kaldı")
  expect(
    page.getByRole("timer").element().closest("[role=status], [aria-live=polite], [aria-live=assertive]"),
  ).toBeNull()
})
test("the bar shows how much is left", async () => {
  await render(
    <div className="w-100">
      <TimeLeft {...at(3600)} />
    </div>,
  )
  await settle()
  const bar = document.querySelector<HTMLElement>("[data-slot=time-left-bar]")!
  expect(bar.offsetWidth / bar.parentElement!.offsetWidth).toBeCloseTo(0.5, 1)
})
test.each(["light", "dark"])("accessible in %s theme", async (theme) => {
  setTheme(theme)
  const { container } = await render(
    <main className="flex flex-col gap-4 bg-background p-4">
      <TimeLeft {...at(9000)}>Ajan bekler.</TimeLeft>
      <TimeLeft {...at(200)}>Ajan bekler.</TimeLeft>
      <TimeLeft variant="line" {...at(200)} />
      <TimeLeft variant="line" {...at(0)} />
    </main>,
  )
  await settle()
  await expectNoAxeViolations(container)
})
