import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { checkWritten, usesSedef } from "./hook"

let root: string
const write = (path: string, text: string) => {
  mkdirSync(dirname(join(root, path)), { recursive: true })
  writeFileSync(join(root, path), text)
}
/** Writes a file as an agent does, and returns what it hears. */
const save = (path: string, text: string, originalFile: string | null = null) => {
  write(path, text)
  return checkWritten({ cwd: root, tool_input: { file_path: join(root, path) }, tool_response: { originalFile } })
}
const page = (...lines: string[]) => `export const Page = () => (\n  <div>\n${lines.join("\n")}\n  </div>\n)\n`
const old = '    <p className="p-[13px]">Old</p>'

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "sedefui-hook-"))
  vi.stubEnv("CLAUDE_PROJECT_DIR", undefined)
  mkdirSync(join(root, ".git"))
  write("package.json", "{}")
  write("src/index.css", '@import "tailwindcss";\n@import "./sedef.css";\n')
})
afterEach(() => {
  vi.unstubAllEnvs()
  rmSync(root, { recursive: true, force: true })
})

test("a new file hears where it is wrong, and how to put it right", async () => {
  const text = await save("src/page.tsx", page("    <button>Send</button>"))
  expect(text).toContain("src/page.tsx")
  expect(text).toMatch(/Line 3, error: .*button/)
})
test("a clean file hears nothing", async () => {
  expect(await save("src/page.tsx", page("    <p>Fine</p>"))).toBeUndefined()
})
test("what was wrong before is not told again, also when it has moved", async () => {
  const before = page(old)
  expect(await save("src/page.tsx", page("    <p>New</p>", old), before)).toBeUndefined()
  const text = await save("src/page.tsx", page('    <p className="p-[14px]">New</p>', old), before)
  expect(text).toContain("p-[14px]")
  expect(text).not.toContain("p-[13px]")
})
test("the same mistake a second time is told where it is new", async () => {
  const text = await save("src/page.tsx", page('    <b className="p-[13px]">New</b>', old), page(old))
  expect(text).toContain("Line 3,")
  expect(text).not.toContain("Line 4,")
})
test("the way to put it right comes once, and a long list is cut", async () => {
  const many = Array.from({ length: 30 }, (_, at) => `    <p className="p-[${at + 1}px]">Text</p>`)
  const text = (await save("src/page.tsx", page(...many)))!
  expect(text.match(/Use a token class/g)).toHaveLength(1)
  expect(text).toContain("And 22 more.")
  expect(text.length).toBeLessThan(1600)
})
test("what it cannot be sure of is left to the whole check", async () => {
  const sheet = (content: string) =>
    `import { Sheet, SheetContent } from "@/components/ui/sheet"\nexport const A = () => <Sheet><SheetContent>${content}</SheetContent></Sheet>\n`
  expect(await save("src/a.tsx", sheet("<Review />"))).toBeUndefined()
  expect(await save("src/a.tsx", sheet("<p>Text</p>"))).toContain("has no title")
})
test("the file is named from the project, wherever the agent stands", async () => {
  write("src/page.tsx", page("    <button>Send</button>"))
  vi.stubEnv("CLAUDE_PROJECT_DIR", root)
  const text = await checkWritten({
    cwd: join(root, "src/components"),
    tool_input: { file_path: join(root, "src/page.tsx") },
  })
  expect(text).toContain("written to src/page.tsx:")
})
test("our components and other kinds of files are left alone", async () => {
  const wrong = page("    <button>Send</button>")
  expect(await save("src/components/ui/button.tsx", wrong)).toBeUndefined()
  expect(await save("src/notes.md", wrong)).toBeUndefined()
})
test("a file that is gone again is no reason to stop", async () => {
  expect(await checkWritten({ cwd: root, tool_input: { file_path: join(root, "src/gone.tsx") } })).toBeUndefined()
})

test("a project without Sedef UI hears nothing", async () => {
  write("src/index.css", '@import "tailwindcss";\n')
  expect(await save("src/page.tsx", page("    <button>Send</button>"))).toBeUndefined()
})
test("the theme also counts when it stands in the stylesheet itself", () => {
  write("src/index.css", '@import "tailwindcss";\n:root {\n  --bed: oklch(0.9 0 0);\n}\n')
  expect(usesSedef(join(root, "src/page.tsx"))).toBe(true)
})
test("in a workspace the guide says it, and a neighbor repository does not count", () => {
  write("src/index.css", "")
  write("apps/web/package.json", "{}")
  const file = join(root, "apps/web/src/page.tsx")
  expect(usesSedef(file)).toBe(false)
  write("AGENTS.md", "<!-- sedefui:start -->\n<!-- sedefui:end -->\n")
  expect(usesSedef(file)).toBe(true)
  mkdirSync(join(root, "apps/web/.git"))
  expect(usesSedef(file)).toBe(false)
})
