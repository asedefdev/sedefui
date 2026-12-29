import * as React from "react"
import { afterEach, expect, test, vi } from "vitest"
import { cdp, page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { densities } from "../theme.tokens"
import { AgentRun, type AgentRunLabels, type AgentRunState, type AgentStep } from "./agent-run"

const labels: AgentRunLabels = {
  pause: "Durdur",
  resume: "Sürdür",
  person: "Siz",
  move: (title) => `${title}, taşı`,
  moveHelp: "Ok tuşlarıyla taşıyın.",
  moved: (title, position) => `${title} ${position}. sırada`,
  remove: (title) => `${title}, çıkar`,
  progress: (done, total) => `${done} / ${total}`,
  states: {
    planned: "başlamadı",
    working: "sürüyor",
    waiting: "bekliyor",
    done: "bitti",
    skipped: "atlandı",
    failed: "olmadı",
  },
}
const plan: AgentStep[] = [
  { id: "find", title: "Bul", state: "done", result: "42 fatura", detail: "1.284 kayda bakıldı" },
  {
    id: "send",
    title: "Gönder",
    state: "working",
    note: "Kaya Yapı için yazılıyor",
    progress: { done: 19, total: 38 },
  },
  { id: "offer", title: "Öner", state: "planned", note: "Hazırlanıyor" },
  { id: "sum", title: "Özetle", state: "planned" },
  { id: "tell", title: "Haber ver", state: "planned" },
]
const with_ = (steps: AgentStep[], id: string, more: Partial<AgentStep>) =>
  steps.map((step) => (step.id === id ? { ...step, ...more } : step))
interface ExampleProps {
  steps?: AgentStep[]
  state?: AgentRunState
  onPause?: () => void
  onResume?: () => void
  onOrderChange?: (ids: string[]) => void
  onRemove?: (id: string) => void
}
/** Lets a test change the steps, as the app would. */
let change: (next: (steps: AgentStep[]) => AgentStep[]) => void
function Example({
  steps: first = plan,
  state = "working",
  onPause = () => {},
  onResume = () => {},
  onOrderChange,
  onRemove,
}: ExampleProps) {
  const [steps, setSteps] = React.useState(first)
  change = setSteps
  return (
    <div className="w-96">
      <AgentRun
        label="Hatırlatmalar"
        steps={steps}
        state={state}
        stateLabel={state === "working" ? "Çalışıyor" : "Duruyor"}
        time="0:42"
        labels={labels}
        onPause={onPause}
        onResume={onResume}
        onOrderChange={(ids) => {
          onOrderChange?.(ids)
          setSteps(ids.map((id) => steps.find((step) => step.id === id)!))
        }}
        onRemove={(id) => {
          onRemove?.(id)
          setSteps(steps.filter((step) => step.id !== id))
        }}
      />
    </div>
  )
}
const row = (id: string) => document.querySelector<HTMLElement>(`[data-step=${id}]`)!
const order = () =>
  [...document.querySelectorAll<HTMLElement>("[data-step]:not([data-leaving])")].map((element) => element.dataset.step)
const plate = () => document.querySelector<HTMLElement>("[data-under='[data-now]']")!
const frame = () => new Promise(requestAnimationFrame)
const frames = async (count: number) => {
  for (let i = 0; i < count; i++) await frame()
}
const top = (element: Element) => element.getBoundingClientRect().top
const still = async () => {
  await settle()
  await frames(60)
  await settle()
}
const motion = (value: string) =>
  (cdp() as unknown as { send(method: string, params: object): Promise<unknown> }).send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value }],
  })
afterEach(() => motion(""))

test("says the state of the run and of each step in words", async () => {
  await render(<Example />)
  await expect.element(page.getByRole("region", { name: "Hatırlatmalar" })).toBeVisible()
  expect(row("send").getAttribute("aria-current")).toBe("step")
  expect(row("send").textContent).toContain("sürüyor")
  expect(row("send").textContent).toContain("19 / 38")
  expect(row("offer").textContent).toContain("başlamadı")
  expect(row("offer").textContent).not.toContain("Hazırlanıyor")
})
test("the plate lies under the step at work, and under several that work side by side", async () => {
  await render(<Example />)
  await still()
  const near = (from: string, to: string) => {
    expect(top(plate())).toBeCloseTo(top(row(from)), 0)
    expect(plate().getBoundingClientRect().bottom).toBeCloseTo(row(to).getBoundingClientRect().bottom, 0)
  }
  near("send", "send")
  change((steps) => with_(steps, "offer", { state: "working" }))
  await still()
  near("send", "offer")
  change((steps) => with_(with_(steps, "send", { state: "done" }), "offer", { state: "done" }))
  await still()
  expect(plate().hasAttribute("data-on")).toBe(false)
})
test("the light reaches as far as the work has, and stands still while the run is paused", async () => {
  const view = await render(<Example />)
  await still()
  const light = () => row("send").querySelector<HTMLElement>(".nacre-wait")!
  expect(light().offsetWidth / row("send").offsetWidth).toBeCloseTo(0.5, 1)
  expect(light().hasAttribute("data-busy")).toBe(true)
  await view.rerender(<Example state="paused" />)
  expect(light().hasAttribute("data-busy")).toBe(false)
})
test("pauses and resumes with one button that keeps its place, and cannot be pressed once all is over", async () => {
  const [pause, resume] = [vi.fn(), vi.fn()]
  const view = await render(<Example onPause={pause} onResume={resume} />)
  await page.getByRole("button", { name: "Durdur" }).click()
  await view.rerender(<Example state="paused" onPause={pause} onResume={resume} />)
  await page.getByRole("button", { name: "Sürdür" }).click()
  expect([pause.mock.calls.length, resume.mock.calls.length]).toEqual([1, 1])
  await view.rerender(<Example state="done" onPause={pause} onResume={resume} />)
  expect(document.querySelector("button[aria-label=Durdur]")!.hasAttribute("inert")).toBe(true)
})
test("work that cannot be held in the middle has only a button that ends it", async () => {
  const stop = vi.fn()
  const run = (state: AgentRunState) => (
    <AgentRun
      label="Hatırlatmalar"
      steps={plan}
      state={state}
      stateLabel="…"
      labels={{ ...labels, stop: "Bitir" }}
      onStop={stop}
    />
  )
  const screen = await render(run("working"))
  await expect.element(page.getByRole("button", { name: "Durdur" })).not.toBeInTheDocument()
  await page.getByRole("button", { name: "Bitir" }).click()
  expect(stop).toHaveBeenCalledOnce()
  await screen.rerender(run("waiting"))
  await expect.element(page.getByRole("button", { name: "Bitir" })).toBeVisible()
  await screen.rerender(run("done"))
  await expect.element(page.getByRole("button", { name: "Bitir" })).toHaveAttribute("inert")
})
test("a click on a step that is over opens what it did", async () => {
  await render(<Example />)
  const step = page.getByRole("button", { name: "Bul" })
  await expect.element(step).toHaveAttribute("aria-expanded", "false")
  await step.click()
  await expect.element(page.getByText("1.284 kayda bakıldı")).toBeVisible()
  expect(document.querySelectorAll("[data-slot=agent-step-trigger]")).toHaveLength(1)
})
test("shows the buttons of a step only while it waits or after it has failed", async () => {
  const actions = <button type="button">İzin ver</button>
  await render(<Example steps={with_(plan, "send", { state: "waiting", actions })} />)
  await expect.element(page.getByRole("button", { name: "İzin ver" })).toBeVisible()
  change((steps) => with_(steps, "send", { state: "working" }))
  await still()
  expect(
    page.getByRole("button", { name: "İzin ver" }).element().closest("[inert]")!.getBoundingClientRect().height,
  ).toBe(0)
  change((steps) => with_(steps, "send", { state: "failed", note: "Sunucu yanıt vermedi" }))
  await expect.element(page.getByRole("button", { name: "İzin ver" })).toBeVisible()
  await expect.element(page.getByText("Sunucu yanıt vermedi")).toBeVisible()
})
test("shows what people said to a step", async () => {
  await render(<Example />)
  change((steps) => with_(steps, "send", { messages: [{ id: "1", text: "Daha nazik yaz" }] }))
  await expect.element(page.getByText(/Daha nazik yaz/)).toBeVisible()
  expect(row("send").textContent).toContain("Siz: Daha nazik yaz")
})

const drag = async (id: string, by: number, steps = 6) => {
  const box = row(id).getBoundingClientRect()
  const [x, y] = [box.left + box.width / 2, box.top + 12]
  const at = (type: string, clientY: number, target: EventTarget) =>
    target.dispatchEvent(
      new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, button: 0, clientX: x, clientY }),
    )
  vi.spyOn(HTMLElement.prototype, "setPointerCapture").mockImplementation(() => {})
  at("pointerdown", y, document.elementFromPoint(x, y)!)
  for (let i = 1; i <= steps; i++) {
    at("pointermove", y + (by * i) / steps, window)
    await frame()
  }
  return () => at("pointerup", y + by, window)
}
test("a planned step is dragged to its new place, and one that has begun is not", async () => {
  const onOrderChange = vi.fn()
  await render(<Example onOrderChange={onOrderChange} />)
  await still()
  const drop = await drag("offer", 90)
  expect(row("offer").hasAttribute("data-dragging")).toBe(true)
  drop()
  expect(onOrderChange).toHaveBeenCalledWith(["find", "send", "sum", "tell", "offer"])
  await still()
  expect(order()).toEqual(["find", "send", "sum", "tell", "offer"])
  ;(await drag("send", 90))()
  expect(onOrderChange).toHaveBeenCalledTimes(1)
})
test("a drag ends when a step begins, and nothing is moved", async () => {
  const onOrderChange = vi.fn()
  await render(<Example onOrderChange={onOrderChange} />)
  await still()
  const drop = await drag("offer", 60)
  change((steps) => with_(with_(steps, "send", { state: "done" }), "offer", { state: "working" }))
  await frames(2)
  expect(document.querySelector("[data-dragging]")).toBeNull()
  drop()
  await still()
  expect(onOrderChange).not.toHaveBeenCalled()
  expect(row("offer").style.translate).toBe("")
})
test("the arrow keys move a step, keep the focus on it and say its new place", async () => {
  await render(<Example />)
  const handle = page.getByRole("button", { name: "Özetle, taşı" })
  handle.element().focus()
  await userEvent.keyboard("{ArrowUp}")
  expect(order()).toEqual(["find", "send", "sum", "offer", "tell"])
  await expect.element(handle).toHaveFocus()
  await expect.element(page.getByText("Özetle 3. sırada")).toBeInTheDocument()
  // Not above a step that has begun.
  await userEvent.keyboard("{ArrowUp}")
  expect(order()).toEqual(["find", "send", "sum", "offer", "tell"])
})
test("a step that is fixed has no handle and cannot be taken out", async () => {
  await render(<Example steps={with_(plan, "tell", { fixed: true })} />)
  expect(row("tell").querySelectorAll("button")).toHaveLength(0)
  expect(row("sum").querySelectorAll("button")).toHaveLength(2)
})
test("a step that is taken out shrinks away, and the focus goes to the next one", async () => {
  const onRemove = vi.fn()
  await render(<Example onRemove={onRemove} />)
  await still()
  const full = row("offer").offsetHeight
  const button = page.getByRole("button", { name: "Öner, çıkar" })
  button.element().focus()
  await userEvent.keyboard("{Enter}")
  expect(onRemove).toHaveBeenCalledWith("offer")
  await frames(3)
  expect(row("offer").offsetHeight).toBeGreaterThan(0)
  expect(row("offer").offsetHeight).toBeLessThan(full + 1)
  await expect.element(page.getByRole("button", { name: "Özetle, çıkar" })).toHaveFocus()
  await expect.poll(() => row("offer")).toBeNull()
})
test("steps below never jump when the next step begins", async () => {
  await render(<Example />)
  await still()
  // A growing note moves them first, so their first places are long out of date.
  change((steps) =>
    with_(steps, "send", {
      note: "Kaya Yapı için yazılıyor. Bu müşterinin üç açık faturası var, en eskisi 61 gündür bekliyor, bu yüzden daha uzun sürüyor.",
    }),
  )
  await still()
  const places = [top(row("tell"))]
  change((steps) => with_(with_(steps, "send", { state: "done" }), "offer", { state: "working" }))
  for (let i = 0; i < 40; i++) {
    await frame()
    places.push(top(row("tell")))
  }
  const jumps = places.slice(1).map((place, index) => Math.abs(place - places[index]!))
  expect(Math.max(...jumps), `${places}`).toBeLessThan(16)
})
test("an order that the app changes slides, too", async () => {
  await render(<Example />)
  await still()
  const from = top(row("tell"))
  change((steps) => [...steps.slice(0, 2), steps[4]!, steps[2]!, steps[3]!])
  await frames(2)
  expect(Math.abs(top(row("tell")) - from)).toBeLessThan(40)
  await still()
  expect(from - top(row("tell"))).toBeGreaterThan(50)
})
test.each(densities)("%s: every row is as tall as the others, whatever its state", async (density) => {
  document.documentElement.dataset.density = density
  await render(
    <Example steps={plan.map((step) => ({ ...step, note: undefined, detail: undefined, messages: undefined }))} />,
  )
  await still()
  expect(new Set(plan.map(({ id }) => row(id).offsetHeight)).size).toBe(1)
})
const states: AgentRunState[] = ["working", "waiting", "paused", "done", "failed"]
/** Where the letters are, not the box around them. */
const letters = (element: Element) => {
  const range = document.createRange()
  range.selectNodeContents(element)
  return range.getBoundingClientRect()
}
test.each(densities.flatMap((density) => (["ltr", "rtl"] as const).map((dir) => [density, dir] as const)))(
  "%s, %s: the state begins where the marks do, and the icon of the button ends where the results do",
  async (density, dir) => {
    const steps: AgentStep[] = [
      { id: "find", title: "Bul", state: "done", result: "42 fatura" },
      { id: "send", title: "Gönder", state: "working" },
    ]
    await render(
      <div dir={dir} data-density={density} className="w-80">
        {states.flatMap((state) =>
          ["Sürüyor", "Ödeme günü geçmiş bütün faturalar için hatırlatma yazılıyor"].flatMap((stateLabel) =>
            [undefined, "0:42"].map((time) => (
              <AgentRun
                key={state + stateLabel + time}
                label="Hatırlatmalar"
                steps={steps}
                state={state}
                stateLabel={stateLabel}
                time={time}
                labels={labels}
                onPause={() => {}}
                onResume={() => {}}
              />
            )),
          ),
        )}
      </div>,
    )
    await settle()
    const [start, end] = dir === "rtl" ? (["right", "left"] as const) : (["left", "right"] as const)
    const runs = [...document.querySelectorAll("[data-slot=agent-run]")]
    expect(runs).toHaveLength(20)
    for (const run of runs) {
      const [status, step] = [run.querySelector("[role=status]")!, run.querySelector("[data-step=find]")!]
      const mark = step.querySelector("svg")!.parentElement!
      expect(status.getBoundingClientRect()[start], "state").toBeCloseTo(mark.getBoundingClientRect()[start], 1)
      const result = [...step.querySelectorAll("span")].findLast((span) => span.textContent === "42 fatura")!
      // The other icon waits behind it, smaller. What counts is what is drawn, not the box around it. The tip of the play icon reaches a little further than the bars.
      const icon = run.querySelectorAll("button svg")[run.getAttribute("data-state") === "paused" ? 1 : 0]!
      const drawn = [...icon.querySelectorAll("path")].map((path) => path.getBoundingClientRect()[end])
      expect(
        Math.abs((end === "right" ? Math.max(...drawn) : Math.min(...drawn)) - letters(result)[end]),
        "button",
      ).toBeLessThan(1.25)
    }
  },
)
test("without motion, everything is at its place at once", async () => {
  await motion("reduce")
  await render(<Example />)
  await frames(3)
  change((steps) => with_(with_(steps, "send", { state: "done" }), "offer", { state: "working" }))
  await frames(4)
  expect(top(plate())).toBeCloseTo(top(row("offer")), 0)
})
test.each(["light", "dark"])("has no accessibility violations in %s", async (theme) => {
  setTheme(theme)
  await render(<Example steps={with_(plan, "send", { messages: [{ id: "1", text: "Daha nazik yaz" }] })} />)
  await still()
  await expectNoAxeViolations(document.body)
})
