import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"

import { Target, type TargetLabels, TargetLine, type TargetProps } from "./target"

const labels: TargetLabels = {
  of: (target) => `/ ${target}`,
  done: "Hedefe ulaşıldı.",
  early: ({ date, days }) => `${date} günü, ${days} gün erken.`,
  short: ({ date, end, gap }) => `${date} günü ${end} olur, ${gap} eksik.`,
  pace: "Hız",
  plan: "bugünkü plan",
  target: "hedef",
  perDay: ({ now, needs, isEnough }) =>
    `Günde ${now}. ${needs ? `${needs} ${isEnough ? "yeterdi" : "gerekiyor"}.` : ""}`,
}
const year = {
  label: "Gelir",
  to: "2027-01-10",
  today: "2026-12-31",
  done: 100,
  format: (value: number) => `${Math.round(value)} lira`,
  locale: "tr",
}
function Example({
  first = 200,
  onChange,
  dir,
  ...props
}: Partial<TargetProps> & { first?: number; onChange?: (target: number) => void }) {
  const [value, setValue] = React.useState(first)
  return (
    <div dir={dir} className="w-[40rem]">
      <Target
        {...year}
        value={value}
        onValueChange={(next) => {
          setValue(next)
          onChange?.(next)
        }}
        step={10}
        paces={[
          { id: "ay", name: "Son 30 gün", perDay: 5 },
          { id: "yil", name: "Bütün yıl", perDay: 20 },
        ]}
        labels={labels}
        {...props}
      />
    </div>
  )
}
const group = () => page.getByRole("group", { name: "Gelir" })
const slider = () => page.getByRole("slider", { name: "hedef" })

test("it says what will be missing, and what it would take", async () => {
  await render(<Example />)
  await expect.poll(() => group().element().textContent).toContain("10 Ocak günü 150 lira olur, 50 lira eksik.")
  await expect.poll(() => group().element().textContent).toContain("Günde 5 lira. 10 lira gerekiyor.")
})
test("another pace leads somewhere else", async () => {
  await render(<Example />)
  await page.getByText("Bütün yıl").click()
  await expect.poll(() => group().element().textContent).toContain("5 Ocak günü, 5 gün erken.")
  await expect.poll(() => group().element().textContent).toContain("10 lira yeterdi.")
})
test("the keyboard moves the target by one step, and never below what is reached", async () => {
  const onChange = vi.fn()
  await render(<Example first={110} onChange={onChange} />)
  slider().element().focus()
  await userEvent.keyboard("{ArrowRight}")
  expect(onChange).toHaveBeenLastCalledWith(120)
  await userEvent.keyboard("{ArrowLeft}{ArrowLeft}{ArrowLeft}{ArrowLeft}")
  expect(onChange).toHaveBeenLastCalledWith(100)
  await expect.poll(() => group().element().textContent).toContain("Hedefe ulaşıldı.")
})
test("from right to left the arrow to the left makes it more", async () => {
  const onChange = vi.fn()
  await render(<Example dir="rtl" onChange={onChange} />)
  slider().element().focus()
  await userEvent.keyboard("{ArrowLeft}")
  expect(onChange).toHaveBeenLastCalledWith(210)
})
test("the bar keeps its scale while the target changes", async () => {
  await render(<Example />)
  await settle()
  const reached = document.querySelector<HTMLElement>("[data-slot=target] [aria-hidden] > :nth-child(2)")!
  const before = reached.offsetWidth
  slider().element().focus()
  await userEvent.keyboard("{ArrowRight}{ArrowRight}")
  await settle()
  expect(reached.offsetWidth).toBe(before)
})
test("without onValueChange there is nothing to pull, and with one pace nothing to choose", async () => {
  await render(<Example onValueChange={undefined} paces={[{ id: "ay", name: "Son 30 gün", perDay: 5 }]} />)
  expect(slider().query()).toBeNull()
  expect(page.getByRole("radio").query()).toBeNull()
})
test("on the last day, and with nothing at all, it still says something", async () => {
  await render(<Example today="2027-01-10" done={0} paces={[]} />)
  await expect.poll(() => group().element().textContent).toContain("10 Ocak günü 0 lira olur, 200 lira eksik.")
  expect(document.body.innerHTML).not.toContain("NaN")
})
test("cents do not make it a day later, or too little on the very last day", async () => {
  const cents = { today: "2027-01-07", done: 100.1, target: 100.4, perDay: 0.1, labels }
  await render(
    <>
      <TargetLine {...year} {...cents} label="Almanya" to="2027-01-20" />
      <TargetLine {...year} {...cents} label="Fransa" />
    </>,
  )
  const text = (name: string) => page.getByRole("group", { name }).element().textContent
  await expect.poll(() => text("Almanya")).toContain("10 Oca günü, 10 gün erken.")
  await expect.poll(() => text("Fransa")).toContain("10 Oca günü, 0 gün erken.")
})
test("a target in tenths is handed over without crumbs", async () => {
  const onChange = vi.fn()
  await render(<Example first={0.8} done={0} step={0.1} onChange={onChange} />)
  slider().element().focus()
  await userEvent.keyboard("{ArrowLeft}")
  expect(onChange).toHaveBeenLastCalledWith(0.7)
})
test("a line says the same in short", async () => {
  await render(
    <>
      <TargetLine {...year} label="Almanya" target={200} perDay={5} labels={labels} />
      <TargetLine {...year} label="Fransa" target={200} perDay={20} labels={labels} />
      <TargetLine {...year} label="Kıbrıs" target={90} perDay={0} labels={labels} />
    </>,
  )
  await expect
    .poll(() => page.getByRole("group", { name: "Almanya" }).element().textContent)
    .toContain("50 lira eksik.")
  await expect.poll(() => page.getByRole("group", { name: "Fransa" }).element().textContent).toContain("5 gün erken.")
  await expect
    .poll(() => page.getByRole("group", { name: "Kıbrıs" }).element().textContent)
    .toContain("Hedefe ulaşıldı.")
})
test.each(["light", "dark"])("has no accessibility violations in %s", async (theme) => {
  setTheme(theme)
  const { container } = await render(
    <>
      <Example plan={110} />
      <TargetLine {...year} label="Almanya" target={200} perDay={5} labels={labels} />
    </>,
  )
  await settle()
  await expectNoAxeViolations(container)
})
