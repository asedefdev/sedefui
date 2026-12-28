import { globSync, readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { expect, test } from "vitest"

/** language.test.tsx watches the three rules at work. This reads the classes. */
const root = fileURLToPath(new URL("../..", import.meta.url))
const files = globSync("registry/sedef/ui/*.tsx", { cwd: root }).filter((file) => !file.endsWith(".test.tsx"))

test.each(files)("%s keeps to the bed, the plate and the light", (file) => {
  const source = readFileSync(root + file, "utf8")
  // The light has no color of its own in a component. It comes from the classes of the theme.
  expect(source.match(/var\(--nacre-[123]\)|animate-(?:pulse|spin|bounce|ping)/g)).toBeNull()
  // var(--radius-lg) holds the corner of the page, while var(--radius) follows the density around the component.
  expect(source.match(/var\(--radius-\w+\)/g)).toBeNull()
})
