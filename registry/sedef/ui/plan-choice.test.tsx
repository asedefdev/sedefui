import * as React from "react"
import { expect, test } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"

import { type Plan, PlanChoice, type PlanChoiceLabels, type PlanChoiceProps, type PlanPeriod } from "./plan-choice"

const labels: PlanChoiceLabels = {
  period: "Ödeme",
  periods: { month: "Aylık", year: "Yıllık" },
  per: { month: "ayda", year: "yılda" },
  free: "Ücretsiz",
  inYear: (amount) => `yıl boyu ${amount}`,
  saved: (less) => (less ? `${less} az` : "aynı"),
  unlimited: "Sınırsız",
  yes: "Var",
  no: "Yok",
  same: "Hepsinde",
  current: "Planınız",
  fits: "Size yeter",
  used: (amount) => `Sizde ${amount}`,
  short: (plan, feature, used, limit) => `${plan} dar: ${feature} ${used}, ${limit}`,
}
const plans: Plan[] = [
  { id: "a", name: "Az", price: { month: 0, year: 0 }, values: { people: 3, sso: false, mail: true } },
  { id: "b", name: "Orta", price: { month: 29, year: 290 }, values: { people: 25, sso: false, mail: true } },
  { id: "c", name: "Çok", price: { month: 9.5, year: 114 }, values: { people: Infinity, sso: true, mail: true } },
]
function Example({ dir, wide = true, ...props }: Partial<PlanChoiceProps> & { dir?: string; wide?: boolean }) {
  const [value, setValue] = React.useState("b")
  const [period, setPeriod] = React.useState<PlanPeriod>("month")
  return (
    <div dir={dir} className={wide ? "w-[56rem]" : "w-80"}>
      <PlanChoice
        label="Plan"
        plans={plans}
        features={[
          { id: "people", name: "Kişi" },
          { id: "sso", name: "Tek giriş" },
          { id: "mail", name: "destek" },
        ]}
        value={value}
        onValueChange={setValue}
        period={period}
        onPeriodChange={setPeriod}
        currency="EUR"
        locale="en-GB"
        labels={labels}
        {...props}
      />
    </div>
  )
}
const plan = (name: string) => page.getByRole("radio", { name: new RegExp(`^${name}`) })

test("a yearly price is what is paid once a year, and says honestly what is saved", async () => {
  const { container } = await render(<Example />)
  await expect.element(plan("Orta")).toHaveAccessibleDescription(/€29.*ayda.*yıl boyu €348/)
  // Cents are only there when there are any.
  expect(container.textContent).toContain("€9.50")
  await page
    .getByRole("radio", { name: "Yıllık" })
    .or(page.getByRole("button", { name: "Yıllık" }))
    .click()
  await expect.element(plan("Orta")).toHaveAccessibleDescription(/€290.*yılda.*€58 az/)
  await expect.element(plan("Çok")).toHaveAccessibleDescription(/€114.*aynı/)
  await expect.element(plan("Az")).toHaveAccessibleDescription(/^Ücretsiz$/)
})
test("only what tells the plans apart is in the table", async () => {
  const { container } = await render(<Example />)
  const heads = [...container.querySelectorAll('[role="rowheader"]')].map((one) => one.textContent)
  expect(heads).toEqual(["Kişi", "Tek giriş"])
  expect(container.textContent).toContain("Hepsinde destek")
})
test("no plan is marked unless somebody's use or plan says so", async () => {
  const { container, rerender } = await render(<Example />)
  expect(container.textContent).not.toContain("Size yeter")
  await rerender(<Example usage={{ people: 8 }} />)
  await expect.element(page.getByRole("radio", { name: "Orta Size yeter" })).toBeInTheDocument()
  await rerender(<Example usage={{ people: 8 }} current="b" />)
  await expect.element(page.getByRole("radio", { name: "Orta Planınız" })).toBeInTheDocument()
})
test("a plan that is too small says what it is short of", async () => {
  await render(<Example usage={{ people: 8 }} />)
  const status = page.getByRole("status")
  await expect.element(status).toHaveTextContent("")
  ;(plan("Az").element() as HTMLElement).click()
  await expect.element(status).toHaveTextContent("Az dar: Kişi 8, 3")
})
test.each([
  ["ltr", "{ArrowRight}"],
  ["rtl", "{ArrowLeft}"],
])("the arrows go through the plans in %s", async (dir, along) => {
  await render(<Example dir={dir} />)
  plan("Orta").element().focus()
  await userEvent.keyboard(along)
  await expect.element(plan("Çok")).toBeChecked()
  await userEvent.keyboard("{ArrowUp}{ArrowUp}")
  await expect.element(plan("Az")).toBeChecked()
})
test("on a narrow screen only what the chosen plan has is seen", async () => {
  const { container } = await render(<Example wide={false} />)
  await settle()
  const seen = () =>
    [...container.querySelectorAll('[role="cell"]')]
      .filter((one) => getComputedStyle(one).opacity === "1")
      .map((one) => one.textContent)
  expect(seen()).toEqual(["25", "Yok"])
  ;(plan("Çok").element() as HTMLElement).click()
  await expect.poll(seen).toEqual(["Sınırsız", "Var"])
})
test.each(["light", "dark"])("has no accessibility violations in %s", async (theme) => {
  setTheme(theme)
  const { container } = await render(<Example usage={{ people: 8 }} terms="KDV hariç" />)
  await settle()
  await expectNoAxeViolations(container)
})
