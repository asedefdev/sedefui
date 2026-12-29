import { expect, test } from "vitest"
import { levelsOf } from "./levels"

const accounts = levelsOf([
  { id: "10", name: "Banks", parent: "1", note: "102" },
  { id: "1", name: "Current assets", parent: "0" },
  { id: "0", name: "Assets" },
  { id: "11", name: "İş Bankası, Şişli", parent: "10" },
  { id: "9", name: "Bank charges", parent: "8" },
  { id: "8", name: "Costs" },
])
const names = (all: readonly { name: string }[]) => all.map(({ name }) => name)

test("options in any order stand in their levels", () => {
  expect(names(accounts.in())).toEqual(["Assets", "Costs"])
  expect(names(accounts.in("1"))).toEqual(["Banks"])
  expect(names(accounts.wayTo("11"))).toEqual(["Assets", "Current assets", "Banks", "İş Bankası, Şişli"])
  expect(accounts.wayTo(undefined)).toEqual([])
})

test("a search looks at the way too, and takes names that begin with it first", () => {
  expect(names(accounts.find("bank"))).toEqual(["Banks", "Bank charges", "İş Bankası, Şişli"])
  expect(names(accounts.find("sisli"))).toEqual(["İş Bankası, Şişli"])
  expect(names(accounts.find("costs bank"))).toEqual(["Bank charges"])
  expect(names(accounts.find("102"))).toEqual(["Banks"])
  expect(names(accounts.find("  "))).toEqual([])
})

test("one whose place is not known stands at the top, and a circle comes to an end", () => {
  const broken = levelsOf([
    { id: "a", name: "Lost", parent: "gone" },
    { id: "b", name: "First", parent: "c" },
    { id: "c", name: "Second", parent: "b" },
  ])
  expect(names(broken.in())).toEqual(["Lost"])
  expect(names(broken.wayTo("b"))).toEqual(["Second", "First"])
  expect(names(broken.find("first"))).toEqual(["First"])
})

test("a hundred thousand are read and searched quickly", () => {
  const many = Array.from({ length: 100_000 }, (_, at) => ({
    id: String(at),
    name: `Account ${at}`,
    parent: at < 10 ? undefined : String(Math.floor(at / 10)),
  }))
  const start = performance.now()
  const levels = levelsOf(many)
  expect(levels.find("99999")).toHaveLength(1)
  expect(levels.wayTo("99999")).toHaveLength(5)
  expect(performance.now() - start).toBeLessThan(2000)
})
