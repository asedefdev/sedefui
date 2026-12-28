import { writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { type CssRules, fonts, radiusScale, themeRules, tokens, type Tokens } from "../registry/sedef/theme.tokens"

const block = (selector: string, values: Record<string, string>) =>
  `${selector} {\n${Object.entries(values)
    .map(([name, value]) => `  --${name}: ${value};`)
    .join("\n")}\n}\n`

/** Rules inside rules, as CSS. */
export const nested = (rules: CssRules, indent = ""): string =>
  Object.entries(rules)
    .map(([name, value]) =>
      typeof value === "string"
        ? `${indent}${name}: ${value};\n`
        : `${indent}${name} {\n${nested(value, `${indent}  `)}${indent}}\n`,
    )
    .join("")

/** Stylesheet used by the tests and the docs site. Customers get the same values from the registry. */
export function themeCss(source: Tokens): string {
  const inline = {
    "font-sans": "var(--font-sans)",
    "font-mono": "var(--font-mono)",
    ...radiusScale,
    ...Object.fromEntries(Object.keys(source.shadows.light).map((name) => [`shadow-${name}`, `var(--${name})`])),
    ...Object.fromEntries(
      Object.keys({ ...source.light, ...source.category.light }).map((name) => [`color-${name}`, `var(--${name})`]),
    ),
  }
  return [
    "/* Generated from theme.tokens.ts by scripts/theme-css.ts. Do not edit. */\n",
    '@import "tailwindcss";\n@import "tw-animate-css";\n\n@source "./ui";\n@source "./lib";\n@custom-variant dark (&:is(.dark *));\n\n',
    block("@theme inline", inline),
    "\n",
    ":root {\n  color-scheme: light;\n}\n.dark {\n  color-scheme: dark;\n}\n\n",
    block(":root", {
      ...source.light,
      ...source.category.light,
      ...source.shadows.light,
      ...source.nacre.light,
      ...source.wash.light,
      ...source.glass.light,
      ...source.scale,
      ...source.density.standard,
      ...fonts,
    }),
    "\n",
    block(".dark", {
      ...source.dark,
      ...source.category.dark,
      ...source.shadows.dark,
      ...source.nacre.dark,
      ...source.wash.dark,
      ...source.glass.dark,
    }),
    "\n",
    ...Object.entries(source.density).flatMap(([name, values]) => [block(`[data-density="${name}"]`, values), "\n"]),
    "@layer base {\n  * {\n    @apply border-border outline-ring/50;\n  }\n  body {\n    @apply bg-background font-sans text-foreground;\n  }\n}\n\n",
    nested(themeRules),
  ].join("")
}

/** The same for a customer, whose own stylesheet loads Tailwind and whose files Tailwind finds by itself. */
export const customerCss = (source: Tokens) => {
  const css = themeCss(source)
  return [
    "/* The theme of Sedef UI. MIT License, https://sedefui.dev */\n",
    '@import "tw-animate-css";\n@import "@fontsource-variable/geist";\n@import "@fontsource-variable/geist-mono";\n\n',
    css.slice(css.indexOf("@custom-variant")),
  ].join("")
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(new URL("../registry/sedef/preview.css", import.meta.url), themeCss(tokens))
}
