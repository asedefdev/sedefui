import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"

import { type LevelOption, LevelSelect, type LevelSelectProps } from "./level-select"

const options: LevelOption[] = [
  { id: "1", name: "Assets" },
  { id: "10", name: "Current assets", parent: "1" },
  { id: "102", name: "Banks", parent: "10", note: "102" },
  { id: "102.1", name: "Euro account", parent: "102", note: "102.1" },
  { id: "102.2", name: "Lira account", parent: "102", note: "102.2", blocked: "closed in March" },
  { id: "7", name: "Costs" },
  { id: "760", name: "Bank charges", parent: "7", note: "760" },
]
const labels: LevelSelectProps["labels"] = {
  placeholder: "Choose an account",
  top: "All accounts",
  search: "Name or number",
  inside: (many) => `${many} inside`,
  found: (many) => `${many} found`,
  none: "No account has this name",
  lowest: "Only the lowest level can be chosen",
}
const same = { label: "Account", options, labels, locale: "en" }
const open = async (name: string) => {
  await page.getByRole("button", { name }).click()
  await expect.element(page.getByRole("combobox", { name: "Name or number" })).toHaveFocus()
}
const option = (name: string | RegExp) => page.getByRole("option", { name })

test("goes down level by level, and the way stands beneath the field", async () => {
  const change = vi.fn()
  await render(<LevelSelect {...same} help="Where it is booked" onValueChange={change} />)
  await expect.element(page.getByText("Where it is booked")).toBeVisible()
  await open("Account Choose an account")
  await option("Assets 1 inside").click()
  await option("Current assets 1 inside").click()
  await option("Banks 102 2 inside").click()
  expect(change).not.toHaveBeenCalled()
  await option("Euro account 102.1").click()
  expect(change).toHaveBeenCalledExactlyOnceWith("102.1")
  await expect.element(page.getByText("Assets / Current assets / Banks")).toBeVisible()
  await expect.element(page.getByRole("button", { name: "Account Euro account 102.1" })).toHaveFocus()
})

test("the arrow keys go in and out, and come back to the row they left", async () => {
  const change = vi.fn()
  await render(<LevelSelect {...same} onValueChange={change} />)
  await open("Account Choose an account")
  await userEvent.keyboard("{ArrowDown}{ArrowRight}")
  await expect.element(option("Bank charges 760")).toBeVisible()
  await userEvent.keyboard("{ArrowLeft}")
  await expect.element(option("Costs 1 inside")).toHaveAttribute("data-highlighted")
  await userEvent.keyboard("{Enter}{Enter}")
  expect(change).toHaveBeenCalledExactlyOnceWith("760")
})

test("from right to left the arrow keys are the other way round", async () => {
  document.documentElement.dir = "rtl"
  await render(<LevelSelect {...same} />)
  await open("Account Choose an account")
  await userEvent.keyboard("{ArrowLeft}")
  await expect.element(option("Current assets 1 inside")).toBeVisible()
  await userEvent.keyboard("{ArrowRight}")
  await expect.element(option("Assets 1 inside")).toBeVisible()
  document.documentElement.dir = ""
})

test("it opens where the chosen one is, and the way leads back", async () => {
  await render(<LevelSelect {...same} defaultValue="102.1" />)
  await open("Account Euro account 102.1")
  await expect.element(option("Euro account 102.1")).toHaveAttribute("aria-selected", "true")
  await page.getByRole("button", { name: "Assets", exact: true }).click()
  await expect.element(option("Current assets 1 inside")).toHaveAttribute("data-highlighted")
})

test("a search finds in all levels, and each one has its way", async () => {
  const change = vi.fn()
  await render(<LevelSelect {...same} onValueChange={change} />)
  await open("Account Choose an account")
  await userEvent.keyboard("bank")
  await expect.element(page.getByText("2 found")).toBeVisible()
  await expect.element(option(/Banks 102.*Assets \/ Current assets/)).toBeVisible()
  await userEvent.keyboard("{ArrowDown}{Enter}")
  expect(change).toHaveBeenCalledExactlyOnceWith("760")
  await open("Account Bank charges 760")
  await userEvent.keyboard("zzz")
  await expect.element(page.getByText("No account has this name")).toBeVisible()
  await userEvent.keyboard("{Escape}")
  await expect.element(option("Bank charges 760")).toBeVisible()
})

test("what cannot be chosen says why, and nothing happens", async () => {
  const change = vi.fn()
  await render(<LevelSelect {...same} defaultValue="102.1" onValueChange={change} />)
  await open("Account Euro account 102.1")
  await expect.element(page.getByText("Only the lowest level can be chosen")).toBeVisible()
  await option("Lira account 102.2 closed in March").click({ force: true })
  expect(change).not.toHaveBeenCalled()
})

test("a level itself can be chosen where it has a name for that", async () => {
  const change = vi.fn()
  await render(
    <LevelSelect
      {...same}
      labels={{ ...labels, whole: (name) => `All of ${name}` }}
      defaultValue="102"
      onValueChange={change}
    />,
  )
  expect(document.body.textContent).toContain("Banks")
  await open("Account Banks 102")
  await expect.element(option("All of Banks")).toHaveAttribute("aria-selected", "true")
  expect(page.getByText("Only the lowest level can be chosen").elements()).toHaveLength(0)
  await userEvent.keyboard("{ArrowLeft}{ArrowUp}{Enter}")
  expect(change).toHaveBeenCalledExactlyOnceWith("10")
})

test("only what is seen is drawn, and a form gets the id", async () => {
  const many = Array.from({ length: 5000 }, (_, at) => ({ id: `a${at}`, name: `Account ${at}` }))
  await render(
    <form>
      <LevelSelect {...same} name="account" options={many} defaultValue="a4000" />
    </form>,
  )
  expect(new FormData(document.querySelector("form")!).get("account")).toBe("a4000")
  await open("Account Account 4000")
  await expect.element(option("Account 4000")).toBeVisible()
  expect(document.querySelectorAll("[role=option]").length).toBeLessThan(30)
})

test.each(["light", "dark"] as const)("is accessible in %s, also open", async (theme) => {
  setTheme(theme)
  await render(
    <main className="grid gap-4 bg-background p-4 text-foreground">
      <LevelSelect {...same} defaultValue="102.1" error="This account was closed" />
    </main>,
  )
  await settle()
  await expectNoAxeViolations(document.body)
  await open("Account Euro account 102.1")
  await settle()
  await expectNoAxeViolations(document.body)
})
