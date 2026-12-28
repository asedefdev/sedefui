import { spawnSync } from "node:child_process"
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { afterEach, beforeEach, expect, test } from "vitest"
import type { CheckReport } from "@sedef/check"

const cli = fileURLToPath(new URL("./cli.ts", import.meta.url))
const tsx = import.meta.resolve("tsx")
let root: string

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "sedef-check-"))
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

const write = (path: string, code: string) => {
  mkdirSync(dirname(join(root, path)), { recursive: true })
  writeFileSync(join(root, path), code)
}
const run = (...args: string[]) => {
  const { status, stdout, stderr } = spawnSync(process.execPath, ["--import", tsx, cli, ...args], {
    cwd: root,
    encoding: "utf8",
  })
  return { status, stdout, stderr }
}
const report = (...args: string[]) => JSON.parse(run("check", ...args, "--json").stdout) as CheckReport

const bad = `export const A = () => <button type="button">Save</button>\n`
const warning = `import { Button } from "@/components/ui/button"\nexport const A = () => <footer><Button>A</Button><Button>B</Button></footer>\n`

test("exits 1 when there is an error and says where, what and how to fix it", () => {
  write("src/a.tsx", bad)
  const { status, stdout } = run("check", "src")
  expect(status).toBe(1)
  expect(stdout).toMatch(/^src\/a\.tsx:1:24 error no-raw-element Raw HTML element.*\n {2}Use the Sedef Button/)
  expect(stdout).toContain("1 error, 0 warnings in 1 file")
})
test("exits 0 when there are only warnings", () => {
  write("a.tsx", warning)
  const { status, stdout } = run("check", ".")
  expect(status).toBe(0)
  expect(stdout).toContain("0 errors, 1 warning in 1 file")
})
test("--json prints exactly one report on stdout", () => {
  write("a.tsx", bad)
  write("b.jsx", warning)
  const { status, stdout, stderr } = run("check", ".", "--json")
  expect(status).toBe(1)
  expect(stderr).toBe("")
  expect(JSON.parse(stdout)).toMatchObject({
    files: 2,
    errors: 1,
    warnings: 1,
    findings: [{ file: "a.tsx" }, { file: "b.jsx" }],
  })
})
test("skips installed components, dependencies and build output", () => {
  for (const folder of ["components/ui", "src/components/ui", "node_modules/x", "dist", ".next"])
    write(`${folder}/a.tsx`, bad)
  write("src/page.tsx", bad)
  expect(report(".").findings.map((f) => f.file)).toEqual(["src/page.tsx"])
})
test("skips the ui folder named in components.json", () => {
  write("components.json", JSON.stringify({ aliases: { ui: "@/shared/ui" } }))
  write("src/shared/ui/button.tsx", bad)
  write("src/shared/uikit/page.tsx", bad)
  expect(report("src").findings.map((f) => f.file)).toEqual(["src/shared/uikit/page.tsx"])
})
const checked = (...args: string[]) => report(...args).findings.map((f) => f.file)

test("a custom ui folder never hides the user's own code", () => {
  write("components.json", JSON.stringify({ aliases: { ui: "@/components" } }))
  write("src/components/button.tsx", bad)
  write("src/components/billing/form.tsx", bad)
  write("src/features/components/page.tsx", bad)
  expect(checked("src")).toEqual(["src/components/billing/form.tsx", "src/features/components/page.tsx"])
})
test("reads the settings of the project a file belongs to, not of a folder above it", () => {
  write("components.json", JSON.stringify({ aliases: { ui: "@/pages" } }))
  write("apps/web/package.json", "{}")
  write("apps/web/pages/home.tsx", bad)
  expect(checked("apps/web")).toEqual(["apps/web/pages/home.tsx"])
})
test("skips installed components in a shared package of a monorepo", () => {
  write("packages/ui/package.json", JSON.stringify({ name: "@workspace/ui" }))
  write("packages/ui/components.json", JSON.stringify({ aliases: { ui: "@workspace/ui/components" } }))
  write("packages/ui/src/components/button.tsx", bad)
  write("apps/web/package.json", "{}")
  write("apps/web/components.json", JSON.stringify({ aliases: { ui: "@workspace/ui/components" } }))
  write("apps/web/components/page.tsx", bad)
  expect(checked(".")).toEqual(["apps/web/components/page.tsx"])
})
test("skips installed components when run from inside their parent folder", () => {
  write("package.json", "{}")
  write("components/ui/button.tsx", bad)
  write("components/page.tsx", bad)
  const { stdout } = spawnSync(process.execPath, ["--import", tsx, cli, "check", ".", "--json"], {
    cwd: join(root, "components"),
    encoding: "utf8",
  })
  expect((JSON.parse(stdout) as CheckReport).findings.map((f) => f.file)).toEqual(["page.tsx"])
})
test("continues after a file with a syntax error", () => {
  write("a.tsx", "const = <a>")
  write("b.tsx", bad)
  expect(report(".").findings.map((f) => f.check)).toEqual(["parse-error", "no-raw-element"])
})
test("checks a single file, and counts a file once when paths overlap", () => {
  write("src/a.tsx", bad)
  expect(report("src/a.tsx", "src", ".").files).toBe(1)
})
test("says its version, and what it can do when it is asked for nothing", () => {
  const { version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"))
  expect(run("--version")).toMatchObject({ status: 0, stdout: `${version}\n` })
  expect(run()).toMatchObject({ status: 0, stdout: expect.stringContaining("add <name...>") })
  expect(run("ad")).toMatchObject({ status: 2, stderr: expect.stringContaining("There is no command ad.") })
})
test("exits 2 when there is nothing it can check", () => {
  write("a.css", "a { color: red }")
  mkdirSync(join(root, "empty"))
  for (const path of ["a.css", "empty"])
    expect(run("check", path)).toMatchObject({ status: 2, stderr: expect.stringContaining("No .tsx or .jsx files") })
})
test("skips other file types when they come with a component, and accepts an installed one", () => {
  write("a.css", "a { color: red }")
  write("a.tsx", "export const a = 1")
  write("components/ui/button.tsx", bad)
  expect(report("a.css", "a.tsx").files).toBe(1)
  expect(run("check", "components/ui/button.tsx").status).toBe(0)
})
test.each([
  [["check", "missing"], /missing/],
  [["check"], /Usage/],
  [["nope", "."], /Usage/],
  [["check", ".", "--nope"], /--nope/],
])("exits 2 with a message for %j", (args, message) => {
  const { status, stdout, stderr } = run(...(args as string[]))
  expect(status).toBe(2)
  expect(stdout).toBe("")
  expect(stderr).toMatch(message as RegExp)
})
test("--help exits 0", () => expect(run("--help")).toMatchObject({ status: 0, stdout: expect.stringMatching(/Usage/) }))
