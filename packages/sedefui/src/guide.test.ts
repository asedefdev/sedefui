import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { guideFiles, guideText, hasGuide, withGuide, writeGuide } from "./guide"
import { self } from "./self"

let root: string
let lines: string[]
const write = (path: string, text: string | Buffer) => {
  mkdirSync(dirname(join(root, path)), { recursive: true })
  writeFileSync(join(root, path), text)
}
const read = (path: string) => readFileSync(join(root, path), "utf8")
const run = (dryRun = false) => writeGuide(root, { dryRun, log: (line) => lines.push(line) })
const count = (text: string) => text.split("<!-- sedefui:start -->").length - 1

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "sedefui-guide-"))
  lines = []
  vi.stubEnv("npm_config_user_agent", "npm/11.0.0")
  write("package.json", "{}")
  write("src/index.css", '@import "tailwindcss";\n')
})
afterEach(() => {
  vi.unstubAllEnvs()
  rmSync(root, { recursive: true, force: true })
})

test("it makes AGENTS.md where there is none, and no other file", () => {
  expect(run()).toEqual(["AGENTS.md"])
  expect(read("AGENTS.md")).toContain("`src/components/ui`")
  expect(read("AGENTS.md")).toContain("npx sedefui@latest search")
  expect(existsSync(join(root, "CLAUDE.md"))).toBe(false)
})
test("the commands are those of the project's package manager", () => {
  write("pnpm-lock.yaml", "")
  run()
  expect(read("AGENTS.md")).toContain("pnpm dlx sedefui@latest add dialog")
  expect(read("AGENTS.md")).not.toContain("npx")
})
test("it is short, because agents read it in every session", () => {
  const folders = { ui: "src/components/ui", lib: "", screens: "src/components/screens", examples: "" }
  expect(guideText({ folders, manager: "npm" }).length / 4).toBeLessThan(300)
})
test.each(["# Mine\n\nKeep this.\n", "# Mine\n\nKeep this.", "# Mine\r\n\r\nKeep this.\r\n", "\uFEFF# Mine  \n\n\n"])(
  "what people wrote stays as it is: %j",
  (mine) => {
    write("AGENTS.md", mine)
    run()
    const after = read("AGENTS.md")
    expect(after.startsWith(mine)).toBe(true)
    // One kind of line ending, the one that was there.
    if (mine.includes("\r\n")) expect(after.replaceAll("\r\n", "")).not.toContain("\n")
    expect(run()).toEqual([])
    expect(read("AGENTS.md")).toBe(after)
  },
)
test("an older guide is replaced in its place", () => {
  write("AGENTS.md", "Before\n\n<!-- sedefui:start -->\nold\n<!-- sedefui:end -->\n\nAfter $& $1\n")
  run()
  expect(read("AGENTS.md")).toMatch(/^Before\n\n<!-- sedefui:start -->\n[^]*<!-- sedefui:end -->\n\nAfter \$& \$1\n$/)
  expect(read("AGENTS.md")).not.toContain("old\n")
  expect(count(read("AGENTS.md"))).toBe(1)
})
test("with one of its two lines gone, nothing is written anywhere", () => {
  write("AGENTS.md", "Mine\n")
  write("CLAUDE.md", "Text\n<!-- sedefui:start -->\nmore text\n")
  expect(() => run()).toThrow("Put it back")
  expect(read("AGENTS.md")).toBe("Mine\n")
  expect(() => withGuide("<!-- sedefui:end --> <!-- sedefui:start -->", "x")).toThrow("Put it back")
})
test("a CLAUDE.md gets it too, unless it brings AGENTS.md in", () => {
  write("CLAUDE.md", "Mine\n")
  expect(run()).toEqual(["AGENTS.md", "CLAUDE.md"])
  write("CLAUDE.md", "See @AGENTS.md\n")
  expect(guideFiles(root)).toEqual(["AGENTS.md"])
  write("CLAUDE.md", "Read AGENTS.md\n")
  expect(guideFiles(root)).toEqual(["AGENTS.md", "CLAUDE.md"])
})
test("one in a folder of its own is found, and there @../AGENTS.md brings the other in", () => {
  write(".claude/CLAUDE.md", "Mine\n")
  expect(guideFiles(root)).toEqual(["AGENTS.md", ".claude/CLAUDE.md"])
  write(".claude/CLAUDE.md", "@../AGENTS.md\n")
  expect(guideFiles(root)).toEqual(["AGENTS.md"])
})
test("two names for one file get it once", () => {
  write("AGENTS.md", "Mine\n")
  symlinkSync("AGENTS.md", join(root, "CLAUDE.md"))
  expect(run()).toEqual(["AGENTS.md"])
  expect(count(read("CLAUDE.md"))).toBe(1)
})
test("a file that is not UTF-8 is left alone", () => {
  const bytes = Buffer.from([0x4d, 0xfc, 0x0a])
  write("AGENTS.md", bytes)
  expect(() => run()).toThrow("UTF-8")
  expect(readFileSync(join(root, "AGENTS.md")).equals(bytes)).toBe(true)
})
test("--dry-run shows it and writes nothing", () => {
  expect(hasGuide(root)).toBe(false)
  run(true)
  expect(lines.join("\n")).toContain("## Sedef UI")
  expect(existsSync(join(root, "AGENTS.md"))).toBe(false)
  run()
  expect(hasGuide(root)).toBe(true)
})
test("the package with all of Pro inside names itself, and no key", () => {
  const before = { ...self }
  Object.assign(self, { name: "everything", isWhole: true })
  try {
    run()
    expect(read("AGENTS.md")).toContain("`npx everything search")
    expect(read("AGENTS.md")).not.toMatch(/key|@latest/)
  } finally {
    Object.assign(self, before, { isWhole: before.isWhole })
  }
})
