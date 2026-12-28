import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import {
  Timeline,
  TimelineDay,
  TimelineDetail,
  TimelineEvent,
  TimelineMore,
  TimelineTime,
  TimelineTitle,
} from "./timeline"

const example = ({
  unreviewed,
  loading = false,
  onMore = () => {},
}: { unreviewed?: string; loading?: boolean; onMore?: () => void } = {}) => (
  <Timeline>
    <TimelineDay label="Bugün">
      <TimelineEvent actor="agent" actorLabel="Fatura agent'ı" unreviewed={unreviewed}>
        <TimelineTitle>Vade 30 günden 45 güne çıktı</TimelineTitle>
        <TimelineTime dateTime="2026-12-25T09:12:00Z">12:12</TimelineTime>
        <TimelineDetail label="Neden?">
          <p>Sözleşmenin 4. maddesi.</p>
        </TimelineDetail>
      </TimelineEvent>
      <TimelineEvent actor="person">
        <TimelineTitle>Ada Lovelace sözleşmeyi yükledi</TimelineTitle>
        <TimelineTime dateTime="2026-12-25T08:00:00Z">11:00</TimelineTime>
      </TimelineEvent>
    </TimelineDay>
    <TimelineDay label="Dün">
      <TimelineEvent actor="system">
        <TimelineTitle>Yedek alındı</TimelineTitle>
      </TimelineEvent>
    </TimelineDay>
    <TimelineMore loading={loading} onClick={onMore}>
      Daha eskiler
    </TimelineMore>
  </Timeline>
)
const agentEvent = () => document.querySelector<HTMLElement>("[data-actor=agent]")!

test("a day is a heading with a list of events", async () => {
  await render(example())
  await expect.element(page.getByRole("heading", { level: 3, name: "Bugün" })).toBeVisible()
  expect(page.getByRole("list", { name: "Bugün" }).element().children).toHaveLength(2)
  expect(document.querySelector("time")!.dateTime).toBe("2026-12-25T09:12:00Z")
})
test("an agent's event says so in words, and carries the mark only while nobody has looked", async () => {
  const screen = await render(example({ unreviewed: "Henüz bakılmadı" }))
  expect(agentEvent().textContent).toContain("Fatura agent'ı")
  expect(agentEvent().textContent).toContain("Henüz bakılmadı")
  expect(agentEvent().dataset.agentMark).toBe("on")
  // The mark is as tall as the event, not as the space below it.
  expect(agentEvent().getBoundingClientRect().bottom).toBeLessThanOrEqual(
    page.getByRole("button", { name: "Neden?" }).element().getBoundingClientRect().bottom + 1,
  )
  const height = agentEvent().offsetHeight
  await screen.rerender(example())
  expect(agentEvent().dataset.agentMark).toBe("off")
  await settle()
  expect(agentEvent().offsetHeight).toBe(height)
  expect(getComputedStyle(agentEvent().querySelector("[data-slot=timeline-unreviewed]")!).opacity).toBe("0")
  expect(document.querySelectorAll("[data-agent-mark=on]")).toHaveLength(0)
})
test("detail opens in place and says that it is expanded", async () => {
  await render(example())
  const trigger = page.getByRole("button", { name: "Neden?" })
  await expect.element(trigger).toHaveAttribute("aria-expanded", "false")
  await trigger.click()
  await expect.element(trigger).toHaveAttribute("aria-expanded", "true")
  await expect.element(page.getByText("Sözleşmenin 4. maddesi.")).toBeVisible()
})
test("while older events load, the button is busy and keeps its width and the focus", async () => {
  const onMore = vi.fn()
  const screen = await render(example({ onMore }))
  const more = page.getByRole("button", { name: "Daha eskiler" })
  const width = more.element().getBoundingClientRect().width
  await more.click()
  await screen.rerender(example({ onMore, loading: true }))
  await expect.element(more).toHaveAttribute("aria-busy", "true")
  await userEvent.keyboard("{Enter}")
  expect(onMore).toHaveBeenCalledOnce()
  expect(more.element().getBoundingClientRect().width).toBe(width)
  expect(document.activeElement).toBe(more.element())
})
test("a long title wraps beside its time", async () => {
  await render(
    <div style={{ width: 300 }}>
      <Timeline>
        <TimelineDay label="Bugün">
          <TimelineEvent actor="person">
            <TimelineTitle>Uluslararası satın alma sözleşmelerinin değerlendirilmesi tamamlandı</TimelineTitle>
            <TimelineTime dateTime="2026-12-25">12:12</TimelineTime>
          </TimelineEvent>
        </TimelineDay>
      </Timeline>
    </div>,
  )
  const box = document.querySelector("[data-slot=timeline]")!
  expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
  const top = (name: string) => document.querySelector(`[data-slot=${name}]`)!.getBoundingClientRect().top
  expect(Math.abs(top("timeline-title") - top("timeline-time"))).toBeLessThan(6)
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  const screen = await render(example({ unreviewed: "Henüz bakılmadı" }))
  await settle()
  await expectNoAxeViolations(screen.container)
})
