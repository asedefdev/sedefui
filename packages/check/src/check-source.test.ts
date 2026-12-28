import { loadCatalog } from "@sedef/rules"
import { parseSync } from "oxc-parser"
import { expect, test } from "vitest"
import { checkSource } from "./check-source"
import { readImports } from "./imports"

const icon = (tag: string) => `export const X = () => <${tag} size="icon"><Trash /></${tag}>`

test("tracks renamed imports", () => {
  expect(checkSource(`import { Button as B } from "@/components/ui/button"\n${icon("B")}`, "x.tsx")).toMatchObject([
    { check: "icon-button-name", line: 2, file: "x.tsx" },
  ])
})
test("tracks namespace, relative and monorepo imports", () => {
  expect(checkSource(`import * as B from "../ui/button"\n${icon("B.Button")}`, "x.tsx")).toHaveLength(1)
  expect(checkSource(`import { Button } from "@acme/ui/components/button"\n${icon("Button")}`, "x.tsx")).toHaveLength(1)
})
test.each(["other-lib", "@base-ui/react/button"])("ignores a Button imported from %s", (source) => {
  expect(checkSource(`import { Button } from "${source}"\n${icon("Button")}`, "x.tsx")).toEqual([])
})
test("reports a syntax error as one finding", () => {
  expect(checkSource("const = <a>", "x.tsx")).toMatchObject([{ check: "parse-error", line: 1, severity: "error" }])
})
test("reports correct positions after non-ASCII text", () => {
  expect(checkSource(`// ğüşİ 🐚\nconst a = "ğ🐚"; const b = <button>ş</button>`, "x.tsx")).toMatchObject([
    { check: "no-raw-element", line: 2, column: 28 },
  ])
})
test("sorts findings by position", () => {
  const findings = checkSource(
    `const a = <div><button className="bg-red-500">x</button>\n<button>y</button></div>`,
    "x.tsx",
  )
  expect(findings.map((f) => [f.line, f.check])).toEqual([
    [1, "no-raw-element"],
    [1, "no-raw-values"],
    [2, "no-raw-element"],
  ])
})
test.each(["constructor", "toString", "../ui/valueOf"])(
  "survives an import path ending in an object member: %s",
  (path) => {
    expect(
      checkSource(`import { X } from "./${path}"\nconst a = <button>x</button>`, "x.tsx").map((f) => f.check),
    ).toEqual(["no-raw-element"])
  },
)
test.each(["@/components/ui", "../ui", "@/shared/ui/index"])("tracks a barrel import from %s", (path) => {
  expect(checkSource(`import { Button } from "${path}"\n${icon("Button")}`, "x.tsx")).toHaveLength(1)
  expect(checkSource(`import * as Ui from "${path}"\n${icon("Ui.Button")}`, "x.tsx")).toHaveLength(1)
})
test.each(["@heroui/button", "@acme/ui"])("ignores a Button from another package: %s", (path) => {
  expect(checkSource(`import { Button } from "${path}"\n${icon("Button")}`, "x.tsx")).toEqual([])
})
test("recognizes every part in the catalog", () => {
  for (const item of loadCatalog().filter((entry) => entry.kind === "component")) {
    for (const { name } of item.parts) {
      const { program } = parseSync("x.tsx", `import { ${name} as Local } from "@/components/ui/${item.name}"`)
      expect(readImports(program)("Local"), name).toBe(name)
    }
  }
})
