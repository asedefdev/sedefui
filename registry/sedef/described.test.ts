import { globSync, readFileSync } from "node:fs"
import { expect, test } from "vitest"

/** Names that say it all: every word a component shows, its props, and what an icon draws. */
const plain = /(Labels|Props|Icon)$/

test("everything that a file gives to others says what it is", () => {
  const silent: string[] = []
  for (const file of globSync(["registry/sedef/{ui,lib}/*.{ts,tsx}", "packages/*/src/**/*.ts"])) {
    if (/\.(test|rules)\.|test-utils/.test(file)) continue
    const code = readFileSync(file, "utf8")
    const listed = [...code.matchAll(/^export \{([^}]*)\}$/gm)].flatMap(([, names]) =>
      names!.split(",").map((name) => name.trim().replace(/^type /, "")),
    )
    const lines = code.split("\n")
    for (const [index, line] of lines.entries()) {
      const [, isOut, name] = /^(export )?(?:async )?(?:const|function|interface|type|class) (\w+)/.exec(line) ?? []
      if (!name || plain.test(name) || (!isOut && !listed.includes(name))) continue
      if (!lines[index - 1]?.endsWith("*/")) silent.push(`${file} ${name}`)
    }
  }
  expect(silent).toEqual([])
})
