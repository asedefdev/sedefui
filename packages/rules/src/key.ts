import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { parseEnv } from "node:util"

/** The files that shadcn reads as well, the most local one first. So a key is set once for both. */
const files = [".env.local", ".env.development.local", ".env.development", ".env"]

/** The key for Sedef UI Pro that this project has. CI has no such file, so what is set in the environment comes first. */
export function findKey(root: string): string | undefined {
  const inFile = (file: string) =>
    existsSync(join(root, file)) ? parseEnv(readFileSync(join(root, file), "utf8")).SEDEF_KEY : undefined
  for (const read of [() => process.env.SEDEF_KEY, ...files.map((file) => () => inFile(file))]) {
    const key = read()?.trim()
    if (key) return key
  }
}
