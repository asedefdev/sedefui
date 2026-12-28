import { readFileSync } from "node:fs"
import { expect, test } from "vitest"
import { tokens } from "../registry/sedef/theme.tokens"
import { themeCss } from "./theme-css"

test("light and dark define the same tokens", () => {
  expect(Object.keys(tokens.dark).sort()).toEqual(Object.keys(tokens.light).sort())
})
test("each density has a block of its own, standard is the default, and its lengths can be animated", () => {
  const css = themeCss(tokens)
  for (const [name, height] of [
    ["dense", "1.5rem"],
    ["compact", "1.75rem"],
    ["cozy", "2rem"],
    ["standard", "2.25rem"],
    ["comfortable", "2.75rem"],
  ] as const)
    expect(css.split(`[data-density="${name}"] {`)[1]!.split("}")[0]).toContain(`--control-height: ${height};`)
  expect(css.slice(css.indexOf(":root {\n  --"))).toMatch(/^[^}]*--control-height: 2\.25rem;/)
  expect(css).toContain(
    '@property --control-height {\n  syntax: "<length>";\n  inherits: true;\n  initial-value: 36px;',
  )
})
test("the committed preview.css is generated from the tokens", () => {
  expect(readFileSync(new URL("../registry/sedef/preview.css", import.meta.url), "utf8")).toBe(themeCss(tokens))
})
test("the scale is set on :root, where a brand can override it while the app runs", () => {
  const css = themeCss(tokens)
  const inline = css.slice(css.indexOf("@theme inline"), css.indexOf(":root"))
  for (const name of Object.keys(tokens.scale)) {
    expect(inline, name).not.toContain(`--${name}:`)
    expect(css.slice(css.indexOf(":root {\n  --")), name).toContain(`  --${name}: `)
  }
})
