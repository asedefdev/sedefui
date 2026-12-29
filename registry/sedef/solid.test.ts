import { globSync, readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { expect, test } from "vitest"

/** Surfaces are told apart by their fill and by space, never by a line, a frame or a gradient. */
const root = fileURLToPath(new URL("../..", import.meta.url))
const files = globSync(["registry/sedef/ui/*.tsx", "examples/**/*.tsx", "apps/*/components/previews.tsx"], {
  cwd: root,
}).filter((file) => !file.endsWith(".test.tsx"))

const line =
  /^(?:border(?:-[xytblrse])?|border-(?:dashed|border|input|brand|destructive)|divide-[xy]|[hw]-px|(?:bg|before:bg|after:bg)-border|ring-[12]|bg-(?:linear|radial|conic|gradient)\S*)$/
/** People who ask for more contrast, or who move with the keyboard, do get a line. So does whoever turns colors off. */
const asked = /(?:contrast-more|focus|forced-colors)[a-z-]*(?:\/[a-z]+)?\]?:/

test.each(files)("%s draws no lines", (file) => {
  const strings = [...readFileSync(root + file, "utf8").matchAll(/"([^"\n]*)"|`([^`]*)`/g)].map(
    (match) => match[1] ?? match[2]!,
  )
  const drawn = strings.flatMap((text) => {
    const classes = text.split(/\s+/)
    // A border without a color of its own only becomes visible in forced colors, and one in --edge for whoever asks for more contrast.
    const isClear = classes.includes("border-transparent") || classes.includes("border-(--edge)")
    return classes.filter(
      (name) =>
        !asked.test(name) &&
        line.test(name.replace(/^(?:.*:)(?=[^\]]*$)/, "")) &&
        !(isClear && /(?:^|:)border$/.test(name)),
    )
  })
  expect(drawn).toEqual([])
})
