import { readFileSync } from "node:fs"

/** What this package says about itself. Its messages name the command that people have. */
export const self = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")) as {
  name: string
  version: string
  /** Pro is inside, so nothing needs a key. */
  isWhole?: boolean
}
/** How people and agents run it, whether or not it is installed. */
export const command = self.isWhole ? `npx ${self.name}` : `npx ${self.name}@latest`
