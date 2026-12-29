import { expect, test } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { contract, differenceLabels } from "../../../examples/difference"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { settle } from "@/registry/test/animations"
import { setTheme } from "@/registry/test/theme"
import { Difference, type DifferenceProps } from "./difference"

const labels = differenceLabels("en")
const Compared = (props: Partial<DifferenceProps>) => (
  <main style={{ width: 1000 }}>
    <Difference label="Changes" {...contract} labels={labels} {...props} />
  </main>
)
const words = (tag: string) => [...document.querySelectorAll(`[data-change] ${tag}`)].map((one) => one.textContent)
const changes = () => document.querySelectorAll("[data-change]").length
const at = () => document.querySelector("[role=status]")!.textContent
const next = page.getByRole("button", { name: labels.next })
const text = (list: string[], name = "Text") => ({ name, text: list.join("\n") })

test("only the words that changed are marked, on the side they belong to", async () => {
  await render(<Compared before={text(["Paid within 30 days."])} after={text(["Paid within 45 days, in full."])} />)
  await expect.poll(() => words("del")).toEqual(["30"])
  expect(words("ins").join("")).toContain("45")
  expect(words("ins").join("")).toContain("in full")
  expect(words("ins").join("")).not.toContain("days")
})
test("the arrows go from change to change and around", async () => {
  await render(<Compared />)
  await expect.poll(at).toContain("Change 1 of 4")
  ;(next.element() as HTMLElement).focus()
  await userEvent.keyboard("{Enter}")
  await expect.poll(at).toContain("Change 2 of 4")
  await page.getByRole("button", { name: labels.previous }).click()
  await page.getByRole("button", { name: labels.previous }).click()
  await expect.poll(at).toContain("Change 4 of 4")
})
test("a stretch that is the same is folded, and a press opens it", async () => {
  await render(<Compared />)
  expect(document.body.textContent).not.toContain("Risk passes to the buyer")
  await page.getByRole("button", { name: labels.same(6) }).click()
  await expect.poll(() => document.body.textContent).toContain("Risk passes to the buyer")
  expect(page.getByRole("button", { name: labels.same(6) }).query()).toBeNull()
})
test("lines that are the same stand there twice only for the eye", async () => {
  await render(<Compared />)
  const same = [...document.querySelectorAll("p")].filter((one) => one.textContent === "4. Payment")
  expect(same.map((one) => one.getAttribute("aria-hidden"))).toEqual([null, "true"])
  await page.getByRole("radio", { name: labels.stacked }).click()
  await expect
    .poll(() => [...document.querySelectorAll("p")].filter((one) => one.textContent === "4. Payment").length)
    .toBe(1)
})
test("two texts that are the same have nothing to go to", async () => {
  await render(<Compared after={contract.before} />)
  await expect.poll(at).toContain(labels.none)
  expect(next.query()).toBeNull()
})
test("of thousands of changes some hundred are drawn, and going on brings the rest", async () => {
  const list = (word: string) =>
    Array.from({ length: 6000 }, (_, line) => (line % 10 ? `line ${line}` : `${word} ${line}`))
  await render(<Compared before={text(list("old"))} after={text(list("new"))} />)
  await expect.poll(at).toContain("of 600")
  expect(changes()).toBe(200)
  await page.getByRole("button", { name: labels.more(200) }).click()
  await expect.poll(changes).toBe(400)
  await page.getByRole("button", { name: labels.previous }).click()
  await expect.poll(at).toContain("Change 600 of 600")
  await expect.poll(changes).toBe(600)
})
for (const theme of ["light", "dark"])
  test(`everybody can use it, ${theme}`, async () => {
    setTheme(theme)
    try {
      await render(<Compared />)
      await settle()
      await expectNoAxeViolations(document.querySelector("main")!)
    } finally {
      setTheme("light")
    }
  })
