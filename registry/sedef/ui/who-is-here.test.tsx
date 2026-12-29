import { expect, test, vi } from "vitest"
import { page } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"

import { HereAt, LookingOn, type PersonHere, useWriterAt, WhoIsHere } from "./who-is-here"

const labels = { writing: (name: string) => `${name} is writing`, more: (many: number) => `+${many}` }
const lena: PersonHere = { id: "lena", name: "Lena", letters: "LV" }
const ledger: PersonHere = { id: "ledger", name: "Ledger", letters: "L", kind: "agent", tone: "lagoon" }

function Field({ place }: { place: string }) {
  const writer = useWriterAt(place)
  return (
    <div role="group" aria-label={place} className="flex w-80 justify-between">
      <input aria-label={`Value of ${place}`} readOnly={Boolean(writer)} />
      <HereAt place={place} />
    </div>
  )
}
const show = (people: PersonHere[]) => (
  <WhoIsHere people={people} labels={labels} className="bg-background p-4 text-foreground">
    <div role="group" aria-label="top">
      <LookingOn />
    </div>
    <Field place="terms" />
    <Field place="limit" />
  </WhoIsHere>
)
const at = (place: string) => page.getByRole("group", { name: place })

test("shows everyone where they are, and who is changing something", async () => {
  await render(show([lena, { ...ledger, at: "terms", isWriting: true }]))
  await expect.element(at("top").getByRole("img", { name: "Lena" })).toBeVisible()
  await expect.poll(() => at("terms").element().textContent).toContain("Ledger is writing")
  await expect.element(page.getByLabelText("Value of terms")).toHaveAttribute("readonly")
  await expect.element(page.getByLabelText("Value of limit")).not.toHaveAttribute("readonly")
})

test("whoever moves goes there, and does not appear", async () => {
  const { rerender } = await render(show([{ ...lena, at: "terms" }]))
  await settle()
  const face = () => page.getByRole("img", { name: "Lena" }).element()
  const before = face().getBoundingClientRect().top
  await rerender(show([{ ...lena, at: "limit" }]))
  expect(at("limit").element().contains(face())).toBe(true)
  expect(document.getAnimations().length).toBeGreaterThan(0)
  await settle()
  expect(face().getBoundingClientRect().top).toBeGreaterThan(before)
})

test("counts those without room, and says their names", async () => {
  const many = Array.from({ length: 9 }, (_, index) => ({ id: `${index}`, name: `P${index}`, letters: "P" }))
  await render(show(many))
  await expect.poll(() => at("top").getByRole("img", { name: "P5, P6, P7, P8" }).element().textContent).toContain("+4")
})

test("nothing moves when somebody comes or goes", async () => {
  const { rerender } = await render(show([]))
  const box = () => JSON.stringify(["terms", "limit"].map((one) => at(one).element().getBoundingClientRect()))
  const before = box()
  await rerender(show([lena, { ...ledger, at: "terms", isWriting: true }]))
  expect(box()).toBe(before)
})

test("a part outside says what is wrong", async () => {
  const error = vi.spyOn(console, "error").mockImplementation(() => {})
  await expect(async () => render(<LookingOn />)).rejects.toThrow("inside WhoIsHere")
  error.mockRestore()
})

test.each(["light", "dark"] as const)("is accessible in %s", async (theme) => {
  setTheme(theme)
  await render(show([lena, { ...ledger, at: "terms", isWriting: true }]))
  await settle()
  await expectNoAxeViolations(document.body)
})
