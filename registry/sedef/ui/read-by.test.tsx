import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"

import { ReadBy, type ReadByLabels, type Reader } from "./read-by"

const labels: ReadByLabels = {
  standing: (read, all) => (read === all ? "Herkes okudu" : `${all} kişiden ${read} kişi okudu`),
  waiting: "Henüz değil",
  read: "Okudu",
  remind: (count) => `${count} kişiye hatırlat`,
  more: (count) => `ve ${count} kişi daha`,
}
const people: Reader[] = [
  { id: "a", name: "Ada Işık", read: "Bugün 09.12" },
  { id: "b", name: "Bora Kaya" },
  { id: "c", name: "Cem Uz", reminded: "Dün hatırlatıldı" },
]
const line = () => page.getByRole("button", { name: /okudu$/ })
const names = (list: string) =>
  [...page.getByRole("region", { name: list, exact: true }).element().querySelectorAll("li")].map(
    (one) => one.textContent,
  )

test("one line says how many have read it, and the names come when somebody asks", async () => {
  await render(<ReadBy people={people} labels={labels} />)
  await expect.element(page.getByRole("button", { name: "3 kişiden 1 kişi okudu" })).toBeInTheDocument()
  expect(document.body.textContent).not.toContain("Ada Işık")
  await line().click()
  await expect.element(page.getByRole("dialog")).toBeInTheDocument()
  expect(names("Henüz değil")).toEqual(["BKBora Kaya", "CUCem UzDün hatırlatıldı"])
  expect(names("Okudu")).toEqual(["AIAda IşıkBugün 09.12"])
})
test("only those are reminded who have not read it and were not reminded before", async () => {
  const onRemind = vi.fn()
  await render(<ReadBy people={people} onRemind={onRemind} labels={labels} />)
  await line().click()
  await page.getByRole("button", { name: "1 kişiye hatırlat" }).click()
  expect(onRemind).toHaveBeenCalledExactlyOnceWith(["b"])
})
test("there is nobody to remind when all have read it", async () => {
  const all = people.map((one) => ({ ...one, read: "Bugün" }))
  await render(<ReadBy people={all} onRemind={() => {}} labels={labels} />)
  await page.getByRole("button", { name: "Herkes okudu" }).click()
  await expect.element(page.getByRole("dialog")).toBeInTheDocument()
  expect(page.getByRole("button", { name: /hatırlat/ }).query()).toBeNull()
  expect(page.getByRole("region", { name: "Henüz değil" }).query()).toBeNull()
})
test("a face turns to ink where it is", async () => {
  const faces = () => [...document.querySelectorAll('[data-slot="read-by"] [data-slot="avatar"]')]
  const { rerender } = await render(<ReadBy people={people} labels={labels} />)
  expect(faces().map((one) => one.hasAttribute("data-read"))).toEqual([true, false, false])
  await rerender(
    <ReadBy people={people.map((one) => (one.id === "c" ? { ...one, read: "Şimdi" } : one))} labels={labels} />,
  )
  expect(faces().map((one) => one.hasAttribute("data-read"))).toEqual([true, false, true])
})
test("a thousand people stay one line and a list that can be read", async () => {
  const many = Array.from({ length: 1000 }, (_, at) => ({
    id: `${at}`,
    name: `Kişi ${at}`,
    read: at < 40 ? "Dün" : undefined,
  }))
  await render(<ReadBy people={many} labels={labels} />)
  expect(document.querySelectorAll('[data-slot="read-by"] [data-slot="avatar"]')).toHaveLength(3)
  await line().click()
  await expect.element(page.getByText("ve 860 kişi daha")).toBeInTheDocument()
})
test("the keyboard opens and closes it", async () => {
  await render(<ReadBy people={people} labels={labels} />)
  await userEvent.keyboard("{Tab}{Enter}")
  await expect.element(page.getByRole("dialog")).toBeInTheDocument()
  await userEvent.keyboard("{Escape}")
  await expect.poll(() => page.getByRole("dialog").query()).toBeNull()
  await expect.element(line()).toHaveFocus()
})
test.each(["light", "dark"])("has no accessibility violations in %s", async (theme) => {
  setTheme(theme)
  const { container } = await render(<ReadBy people={people} onRemind={() => {}} labels={labels} />)
  await expectNoAxeViolations(container)
  await line().click()
  await settle()
  await expectNoAxeViolations(page.getByRole("dialog").element())
})
