import { mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { findKey } from "./key"

let root: string
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "sedef-key-"))
  vi.stubEnv("SEDEF_KEY", undefined)
})
afterEach(() => {
  vi.unstubAllEnvs()
  rmSync(root, { recursive: true, force: true })
})
const write = (file: string, text: string) => writeFileSync(join(root, file), text)

test("a project without a key has none", () => {
  expect(findKey(root)).toBeUndefined()
  write(".env", "OTHER=1\n")
  write(".env.local", "SEDEF_KEY=\n")
  expect(findKey(root)).toBeUndefined()
})
test("the key is read from the files that shadcn reads, the most local one first", () => {
  write(".env", "SEDEF_KEY=four\n")
  expect(findKey(root)).toBe("four")
  write(".env.development", "SEDEF_KEY=three\n")
  expect(findKey(root)).toBe("three")
  write(".env.development.local", "SEDEF_KEY=two\n")
  expect(findKey(root)).toBe("two")
  write(".env.local", '# Pro\nOTHER=1\nSEDEF_KEY="one" # mine\n')
  expect(findKey(root)).toBe("one")
})
test("an empty line does not hide the key of the next file", () => {
  write(".env.local", "SEDEF_KEY=\n")
  write(".env", "SEDEF_KEY=here\n")
  expect(findKey(root)).toBe("here")
})
test("the environment comes before every file, as in CI", () => {
  write(".env.local", "SEDEF_KEY=file\n")
  vi.stubEnv("SEDEF_KEY", " ci ")
  expect(findKey(root)).toBe("ci")
})
