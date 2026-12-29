import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { findTroubles, WorkPlan, type WorkPlanLabels, type WorkPlanProps, type WorkPlanStep } from "./work-plan"

const first: WorkPlanStep[] = [
  { id: "read", title: "Faturaları oku", doer: "ledger", time: "3 dk" },
  { id: "match", title: "Karşılaştır", note: "Defterden", doer: "ledger", needs: ["read"] },
  { id: "look", title: "Farklara bak", doer: "you", needs: ["match"] },
]
const labels: WorkPlanLabels = {
  move: (step) => `${step}: taşı`,
  takeOut: (step) => `${step}: çıkar`,
  putBack: (step) => `${step}: geri koy`,
  doer: (step, doer) => `${step}: ${doer} yapıyor`,
  trouble: (needed, why) => (why === "out" ? `${needed} çıkarıldı` : `Önce ${needed}`),
  out: "Yapılmayacak",
  add: "Adım ekle",
  start: "Başlat",
  stop: "Durdur",
}
function Example({ steps: from = first, ...props }: Partial<WorkPlanProps>) {
  const [steps, setSteps] = React.useState(from)
  return (
    <WorkPlan
      title="Ödemeleri hazırla"
      steps={steps}
      onStepsChange={setSteps}
      doers={[
        { id: "you", name: "Siz" },
        { id: "ledger", name: "Ledger", agent: "sea" },
      ]}
      onAdd={(title) => setSteps([...steps, { id: title, title, doer: "you" }])}
      summary={`${steps.length} adım`}
      onStart={() => {}}
      locale="tr-TR"
      labels={labels}
      {...props}
    />
  )
}
const order = () => [...document.querySelectorAll<HTMLElement>("[data-step]")].map((one) => one.dataset.step)

test("a step that another one needs says so when it is taken out, and the plan cannot start", async () => {
  const onStart = vi.fn()
  await render(<Example onStart={onStart} />)
  await page.getByRole("button", { name: "Faturaları oku: çıkar" }).click()
  await expect.element(page.getByText("Yapılmayacak")).toBeVisible()
  await expect.element(page.getByText("Faturaları oku çıkarıldı")).toBeVisible()
  await expect.element(page.getByRole("button", { name: "Başlat" })).toBeDisabled()
  await page.getByRole("button", { name: "Faturaları oku: geri koy" }).click()
  await page.getByRole("button", { name: "Başlat" }).click()
  expect(onStart).toHaveBeenCalledOnce()
})
test("the arrow keys move a step, and the focus goes along", async () => {
  await render(<Example />)
  const grip = page.getByRole("button", { name: "Karşılaştır: taşı" })
  grip.element().focus()
  await userEvent.keyboard("{ArrowDown}")
  expect(order()).toEqual(["read", "look", "match"])
  await expect.element(grip).toHaveFocus()
  await expect.element(page.getByText("Önce Karşılaştır")).toBeVisible()
  await userEvent.keyboard("{ArrowDown}{ArrowUp}")
  expect(order()).toEqual(["read", "match", "look"])
})
test("a step is pulled to another place", async () => {
  await render(<Example />)
  const [grip, last] = [
    page.getByRole("button", { name: "Faturaları oku: taşı" }),
    page.getByRole("button", { name: "Farklara bak: taşı" }),
  ]
  await userEvent.dragAndDrop(grip, last)
  await expect.poll(order).toEqual(["match", "look", "read"])
})
test("a step is given to somebody else", async () => {
  await render(<Example />)
  await page.getByRole("button", { name: "Farklara bak: Siz yapıyor" }).click()
  await page.getByRole("menuitem", { name: "Ledger" }).click()
  await expect.element(page.getByRole("button", { name: "Farklara bak: Ledger yapıyor" })).toBeVisible()
})
test("a step of one’s own is added with Enter, and an empty one is not", async () => {
  await render(<Example />)
  const field = page.getByRole("textbox", { name: "Adım ekle" })
  await field.fill("  ")
  await userEvent.keyboard("{Enter}")
  expect(order()).toHaveLength(3)
  await field.fill("Müdüre sor")
  await userEvent.keyboard("{Enter}")
  expect(order()).toHaveLength(4)
  await expect.element(field).toHaveValue("")
})
test("while it is at work nothing can be changed, only stopped", async () => {
  const onStop = vi.fn()
  await render(<Example at="read" onStop={onStop} />)
  expect(document.querySelector("[aria-current=step]")?.textContent).toContain("Faturaları oku")
  await expect.element(page.getByRole("button", { name: "Karşılaştır: taşı" })).toBeDisabled()
  await page.getByRole("button", { name: "Durdur" }).click()
  expect(onStop).toHaveBeenCalledOnce()
})
test("the troubles of a plan are told with their reason", () => {
  expect(findTroubles(first)).toEqual([])
  expect(findTroubles([first[1]!, first[0]!])).toMatchObject([{ id: "match", why: "later" }])
  // A step that is not in the plan at all is no trouble, and one that is out needs nothing.
  expect(findTroubles([{ ...first[2]!, needs: ["gone"] }])).toEqual([])
  expect(
    findTroubles([
      { ...first[0]!, out: true },
      { ...first[1]!, out: true },
    ]),
  ).toEqual([])
})
test.each([320, 390])(
  "on a phone of %i px every word can be read, the time as well, and a thumb hits what can be pressed",
  async (width) => {
    const steps: WorkPlanStep[] = [
      { id: "read", title: "Vadesi gelen bütün tedarikçi faturalarını oku", doer: "ledger", time: "3 dk", out: true },
      {
        id: "look",
        title: "Birbirini tutmayanlara bak",
        note: "Genellikle on kadar",
        doer: "you",
        time: "15 dk",
        needs: ["read"],
      },
    ]
    await render(
      <div style={{ width }}>
        <Example
          steps={steps}
          labels={{
            ...labels,
            trouble: (needed) =>
              `Çıkarılan “${needed}” adımına ihtiyacı var, onsuz başlayamaz ve kimse yerine bir şey yazmadı`,
          }}
        />
      </div>,
    )
    await settle()
    const [title, reason, time] = [
      page.getByText("Birbirini tutmayanlara bak", { exact: true }).first(),
      page.getByText(/Çıkarılan “Vadesi/),
      page.getByText("15 dk"),
    ].map((one) => one.element() as HTMLElement)
    for (const one of [title!, reason!, time!]) {
      expect(one.scrollHeight).toBeLessThanOrEqual(one.clientHeight + 1)
      expect(one.scrollWidth).toBeLessThanOrEqual(one.clientWidth + 1)
    }
    await expect.element(page.getByText("15 dk")).toBeVisible()
    // The reason has the whole row, not only the place beside the button.
    const out = page
      .getByRole("button", { name: "Birbirini tutmayanlara bak: çıkar" })
      .element()
      .getBoundingClientRect()
    expect(reason!.getBoundingClientRect().right).toBeGreaterThan(out.left + out.width / 2)
  },
)
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  await render(<Example steps={first.map((one) => ({ ...one, out: one.id === "read" }))} />)
  await settle()
  await expectNoAxeViolations(document.body)
})
