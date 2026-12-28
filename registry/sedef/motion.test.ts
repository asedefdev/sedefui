import { globSync, readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { expect, test } from "vitest"

/** Nothing in Sedef changes from one frame to the next. This reads the classes; motion.test.tsx watches the components move. */
const root = fileURLToPath(new URL("../..", import.meta.url))
const files = globSync(["registry/sedef/ui/*.tsx", "apps/*/{app,components}/**/*.tsx"], {
  cwd: root,
}).filter((file) => !file.endsWith(".test.tsx"))

const state =
  /^(?:[a-z-]+(?:\/\w+)?:|\*+:)*(?:hover|active|focus|focus-visible|focus-within|disabled|checked|(?:group-|peer-|has-|not-)?(?:data|aria|has)-[^:\s]*(?:\[[^\s]*\])?[^:\s]*):/
const visual =
  /:-?(?:bg|text|border|ring|shadow|opacity|scale|translate|rotate|decoration|fill|stroke|underline|line-through)(?:-|$)/
const fixed =
  /data-\[?(?:orientation|side|variant|closable|slot|numeric|size|kind)|forced-colors:|:text-(?:xs|sm|base|lg|center|start|end)$|:ring-inset$|underline-offset|group-data-today|\[tbody\]/

/** Classes handed to a part that already moves: a Button, a row of a menu or table, or a layer of stacked.ts. */
const inherited = new Set([
  "[&_:is([data-slot=input],[data-slot=textarea],[data-slot=select-trigger],[data-slot=combobox-input],[data-slot=date-picker],[data-slot=month-picker],[data-slot=number-field],[data-slot=time-field-bed],[data-slot=values-input])]:duration-200 data-[agent-mark=on]:[&_:is([data-slot=input],[data-slot=textarea],[data-slot=select-trigger],[data-slot=combobox-input],[data-slot=date-picker],[data-slot=month-picker],[data-slot=number-field],[data-slot=time-field-bed],[data-slot=values-input])]:bg-brand/14",
  "aria-busy:cursor-progress aria-busy:opacity-70",
  "bg-[oklch(from_var(--destructive)_0.51_0.165_h)] text-white hover:bg-[oklch(from_var(--destructive)_0.45_0.155_h)]",
  "aria-pressed:bg-muted",
  "col-start-2 row-start-1 aria-pressed:bg-bed @lg/chart:col-start-3",
  "min-w-(--control-height) px-2 tabular-nums aria-disabled:pointer-events-none aria-disabled:opacity-50",
  "text-destructive data-highlighted:bg-destructive/10 data-highlighted:text-destructive",
  "data-popup-open:bg-bed",
  "bg-brand text-brand-foreground hover:bg-brand/85 hover:text-brand-foreground",
  "data-disabled:opacity-100",
  "grid grid-cols-1 gap-4 rounded-3xl data-hidden:opacity-0 lg:grid-cols-12 ${layerClass} data-ending-style:grid",
  "flex rounded-3xl data-hidden:opacity-0 ${layerClass} data-ending-style:flex",
  "flex min-w-0 flex-col gap-6 p-6 data-hidden:opacity-0 sm:p-8 ${layerClass} data-ending-style:flex",
])

const strings = (source: string) => [...source.matchAll(/"([^"\n]*)"|`([^`]*)`/g)].map((match) => match[1] ?? match[2]!)

test.each(files)("%s changes smoothly, and at once for people who ask for less motion", (file) => {
  const source = readFileSync(root + file, "utf8")
  // Variants add to the first classes of their cva call.
  const base = source.match(/\bcva\(\s*"([^"]*)"/)?.[1]?.split(/\s+/) ?? []
  const sudden = strings(source).flatMap((text) => {
    if (inherited.has(text)) return []
    const classes = text.split(/\s+/)
    const changes = classes.filter((name) => state.test(name) && visual.test(name) && !fixed.test(name))
    if (changes.length === 0) return []
    classes.push(...base)
    // The classes glide and well of the theme move, and stand still for people who ask for less motion.
    if (classes.includes("glide") || classes.includes("well")) return []
    const moves =
      classes.some((name) => /^(?:(?:before|after):)?(?:transition(?:-|$)|\[transition:)/.test(name)) ||
      classes.some((name) => /:animate-(?:in|out)$/.test(name))
    const calm = classes.some((name) =>
      /^motion-reduce:(?:(?:before|after):)?(?:(?:transition|animate)-none|\[transition:none\])$/.test(name),
    )
    return moves && calm ? [] : [changes.join(" ")]
  })
  expect(sudden).toEqual([])
})
