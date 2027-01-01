import { mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { loadCatalog, screens, search } from "@sedef/rules"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { searchText, showText } from "./show"

let root: string
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "sedefui-show-"))
  vi.stubEnv("SEDEF_KEY", undefined)
})
afterEach(() => {
  vi.unstubAllEnvs()
  rmSync(root, { recursive: true, force: true })
})

test("the terminal finds what the MCP server finds, and says what is Pro", () => {
  const query = "approve payments before they go out"
  const text = searchText(query)
  for (const { name, tier, why } of search(query))
    expect(text).toContain(`${name}${tier === "pro" ? " (pro)" : ""}: ${why}`)
  expect(text).toContain("npx sedefui@latest show screen-payment-day")
})
test("without a match it says how to ask", () => {
  expect(searchText("hologram")).toContain('Nothing matches "hologram"')
})
test("components and screens of every kind can be shown", () => {
  const catalog = loadCatalog().filter((_, at) => at % 12 === 0)
  for (const { name } of catalog) expect(showText(name, root)).toContain(`add ${name}`)
  for (const { name } of screens.slice(0, 5)) expect(showText(`screen-${name}`, root)).toContain(`add screen-${name}`)
  expect(showText("@sedef/button", root)).toBe(showText("button", root))
})
test("it shows when to use something else, and the examples", () => {
  const text = showText("dialog", root)
  for (const part of ["Use it when", "Use something else when", "Parts", "Accessibility", "Good: ", "Bad: "])
    expect(text).toContain(part)
})
test("a Pro item says that it needs a key, until the project has one", () => {
  expect(showText("board", root)).toContain("no key")
  writeFileSync(join(root, ".env.local"), "SEDEF_KEY=sedef_live_txn01habc_secret\n")
  expect(showText("board", root)).not.toMatch(/no key|sedef_live/)
  expect(showText("button", root)).not.toContain("Pro")
})
test("guidelines are there, and a wrong name gets the closest one", () => {
  expect(showText("guidelines", root)).toContain("# motion")
  expect(() => showText("buton", root)).toThrow("Did you mean button?")
})
