import { globSync, readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { expect, test } from "vitest"

/** A number that changes rolls, everywhere in the same way. Whatever lines up its digits must roll them too, or still-numbers.json says why it never changes. */
const root = fileURLToPath(new URL("../..", import.meta.url))
const files = globSync(["registry/sedef/ui/*.tsx", "apps/*/{app,components}/**/*.tsx", "examples/**/*.tsx"], {
  cwd: root,
  // Those that are given are made of the others.
}).filter((file) => !file.endsWith(".test.tsx") && !file.startsWith("examples/given/"))

/** How many of them stand still, and why, in every still-numbers*.json. */
const still: Record<string, [count: number, reason: string]> = Object.assign(
  {},
  ...globSync("registry/sedef/still-numbers*.json", { cwd: root }).map((file) =>
    JSON.parse(readFileSync(root + file, "utf8")),
  ),
)

const fixed = (source: string) =>
  [...source.matchAll(/tabular-nums/g)].filter(({ index }) => {
    const before = source.slice(0, index)
    const tag = before.slice(Math.max(0, ...[...before.matchAll(/<[A-Za-z]/g)].map((match) => match.index)))
    return !tag.startsWith("<RollingNumber") && !tag.includes("ref={smoothText}")
  }).length

test.each(files)("the numbers of %s roll", (file) => {
  expect(fixed(readFileSync(root + file, "utf8"))).toBe(still[file]?.[0] ?? 0)
})

test("the list holds nothing that is gone", () => {
  expect(Object.keys(still).filter((file) => !files.includes(file))).toEqual([])
})
