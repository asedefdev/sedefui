import { converter, formatHex, parse, type Rgb, wcagContrast } from "culori"
import { expect, test } from "vitest"
import { contrast, defineTheme, type Theme, themeCss } from "./lib/define-theme"
import { throughGlass } from "./lib/glass"
import { tokens } from "./theme.tokens"
import { sampleThemes } from "./themes"

const modes = ["light", "dark"] as const
const toHsl = converter("hsl")
/** Every hue, from pale to strong and from dark to light. */
const brands = Array.from({ length: 24 }, (_, step) => step * 15).flatMap((h) =>
  [0.25, 0.6, 1].flatMap((s) => [0.12, 0.3, 0.5, 0.7, 0.9].map((l) => formatHex({ mode: "hsl", h, s, l }))),
)
const blend = (front: string, back: string, part: number) => {
  const [a, b] = [parse(front), parse(back)] as [Rgb, Rgb]
  const mix = (channel: "r" | "g" | "b") => a[channel] * part + b[channel] * (1 - part)
  return { mode: "rgb" as const, r: mix("r"), g: mix("g"), b: mix("b") }
}

test("any brand gives a theme in which all text can be read, on the page, on its own tint and on glass", () => {
  expect(new Set(brands).size).toBeGreaterThan(300)
  for (const brand of [...brands, "#ffffff", "#000000", "#808080"])
    for (const tint of [0, 0.5, 1])
      for (const material of ["solid", "glass"] as const) {
        const theme = defineTheme({ brand, tint, material })
        for (const mode of modes) {
          const colors = theme[mode]
          const name = `${brand} ${tint} ${material} ${mode}`
          expect(theme.report[mode].failing, name).toEqual([])
          // As strong as the tints get in badges, alerts and buttons.
          for (const [text, part] of [
            ["success", 0.12],
            ["warning", 0.12],
            ["destructive", 0.16],
            ["brand-text", 0.22],
          ] as const) {
            expect(
              wcagContrast(colors[text]!, blend(colors[text]!, colors.card!, part)),
              `${name} ${text}`,
            ).toBeGreaterThanOrEqual(4.4)
          }
          for (const line of ["input", "ring", "brand"])
            for (const ground of ["background", "card", "popover"])
              expect(wcagContrast(colors[line]!, colors[ground]!), `${name} ${line}`).toBeGreaterThanOrEqual(2.99)
        }
      }
}, 30_000)
test("text on glass can be read with anything behind it, bent by a lens or frosted, and the glass is clear", () => {
  const behind = [0, 0.25, 0.5, 0.75, 1].flatMap((r) =>
    [0, 0.5, 1].flatMap((g) => [0, 1].map((b) => ({ mode: "rgb" as const, r, g, b }))),
  )
  // What is lighter behind the glass is never darker through it.
  for (const mode of modes)
    for (let x = 0; x < 1; x += 0.01)
      expect(throughGlass(mode, [x + 0.01, x + 0.01, x + 0.01])[0]).toBeGreaterThanOrEqual(
        throughGlass(mode, [x, x, x])[0]! - 0.005,
      )
  for (const brand of [undefined, ...brands.filter((_, i) => i % 23 === 0)])
    for (const mode of modes) {
      const colors = defineTheme({ brand, material: "glass" })[mode]
      const [clear, frosted] = [parseFloat(colors["glass-tint"]!) / 100, parseFloat(colors["glass-opacity"]!) / 100]
      expect(clear).toBeLessThan(0.2)
      expect(frosted).toBeLessThan(0.85)
      for (const one of behind) {
        const [r, g, b] = throughGlass(mode, [one.r, one.g, one.b]) as [number, number, number]
        const bent = { mode: "rgb" as const, r, g, b }
        for (const ground of [
          blend(colors.popover!, formatHex(bent), clear),
          blend(colors.popover!, formatHex(one), frosted),
        ])
          for (const text of [
            "foreground",
            "glass-muted-foreground",
            "glass-destructive",
            "glass-success",
            "glass-warning",
            "glass-brand-text",
          ]) {
            expect(
              wcagContrast(colors[text]!, ground),
              `${brand} ${mode} ${text} on ${formatHex(ground)}`,
            ).toBeGreaterThanOrEqual(4.5)
          }
      }
    }
})
test("glass keeps the color of what lies behind it", () => {
  const hue = (color: number[]) => {
    const [r, g, b] = color as [number, number, number]
    return toHsl({ mode: "rgb", r, g, b })!
  }
  for (const mode of modes)
    for (const color of [
      [0.95, 0.64, 0.07],
      [0.88, 0.32, 0.11],
      [0.12, 0.54, 0.44],
      [0.24, 0.53, 0.84],
    ]) {
      const [before, after] = [hue(color), hue(throughGlass(mode, color))]
      expect(Math.abs(((after.h! - before.h! + 540) % 360) - 180)).toBeLessThan(12)
      expect(after.s).toBeGreaterThan(before.s * 0.75)
    }
})
test("the contrast it counts is that of WCAG", () => {
  for (const brand of brands.slice(0, 60))
    expect(contrast(brand, "#fafafa")).toBeCloseTo(wcagContrast(brand, "#fafafa"), 2)
})
test("a theme names every color of the default one, so that nothing of it shines through", () => {
  const { light, dark } = defineTheme({ brand: "#1d5fae" })
  for (const colors of [light, dark])
    expect(Object.keys(colors)).toEqual(expect.arrayContaining(Object.keys(tokens.light)))
  expect(Object.keys(light).sort()).toEqual(Object.keys(dark).sort())
})
test("a brand that can be read is kept, and one that cannot moves in lightness and says so", () => {
  const kept = defineTheme({ brand: "#1D5FAE" })
  expect([kept.light.brand, kept.report.light.isBrandKept]).toEqual(["#1d5fae", true])
  const yellow = defineTheme({ brand: "#ffd400" })
  expect(yellow.report.light.isBrandKept).toBe(false)
  expect(contrast(yellow.light.brand!, "#ffffff")).toBeGreaterThanOrEqual(3)
  expect([yellow.dark.brand, yellow.report.dark.isBrandKept]).toEqual(["#ffd400", true])
})
test("a pinned color is used as it is, its text follows, and the report says what it makes hard to read", () => {
  const { light, report } = defineTheme({
    brand: "#ffd400",
    pin: { light: { brand: "#ffd400", "muted-foreground": "#b0b0b0" } },
  })
  expect(light).toMatchObject({
    brand: "#ffd400",
    primary: "#ffd400",
    "brand-foreground": "#14161b",
    "muted-foreground": "#b0b0b0",
  })
  expect(contrast(light["brand-text"]!, "#ffffff")).toBeGreaterThanOrEqual(4.5)
  expect(report.light.isBrandKept).toBe(true)
  expect(new Set(report.light.failing.map(({ text }) => text))).toEqual(new Set(["muted-foreground"]))
  expect(report.dark.failing).toEqual([])
})
test("ink of your own colors the text, beds and the plate, and stays readable whatever it is", () => {
  const { light, dark, report } = defineTheme({ brand: "#2f5d8a", ink: "#14304F" })
  expect(light).toMatchObject({ foreground: "#14304f", "card-foreground": "#14304f", plate: "#ffffff" })
  expect([light.bed, dark.bed]).toEqual([`${light.foreground}16`, `${dark.foreground}1c`])
  for (const color of [dark.foreground!, dark.plate!])
    expect(Math.abs(((toHsl(color)!.h! - toHsl("#14304f")!.h! + 540) % 360) - 180), color).toBeLessThan(16)
  expect([report.light.failing, report.dark.failing]).toEqual([[], []])
  for (const ink of brands.filter((_, i) => i % 7 === 0))
    for (const brand of [undefined, "#b4532a", "#f2c200"])
      for (const material of ["solid", "glass"] as const) {
        const theme = defineTheme({ brand, ink, tint: 0.5, material })
        for (const mode of modes) expect(theme.report[mode].failing, `${ink} ${brand} ${material} ${mode}`).toEqual([])
      }
}, 30_000)
test("who asks for more contrast gets black and white, whatever the ink is", () => {
  const strong = { tint: 0, contrast: "more" } as const
  expect(defineTheme({ ...strong, ink: "#14304f" })).toEqual(defineTheme(strong))
})
test("beds follow a pinned text color", () => {
  const { light } = defineTheme({ pin: { light: { foreground: "#102030" } } })
  expect([light.bed, light["accent-foreground"]]).toEqual(["#10203016", "#102030"])
})
test("a red brand does not look like danger", () => {
  const { light } = defineTheme({ brand: "#c62828" })
  expect(light.destructive).not.toBe(defineTheme({ brand: "#1d5fae" }).light.destructive)
})
test("more contrast means stronger text and an edge, and glass that is not there", () => {
  const { light, dark, report } = defineTheme({ tint: 0, contrast: "more", material: "glass" })
  for (const colors of [light, dark]) expect(colors).toMatchObject({ edge: "var(--input)", "glass-opacity": "100%" })
  expect(contrast(light["muted-foreground"]!, "#ffffff")).toBeGreaterThan(
    contrast(defineTheme().light["muted-foreground"]!, "#ffffff"),
  )
  expect(report.light.lowest.ratio).toBeGreaterThanOrEqual(4.5)
})
test("a wrong color or name is refused, so that nothing else gets into the CSS", () => {
  expect(() => defineTheme({ brand: "blue" })).toThrow('"blue" is not a color')
  expect(() => defineTheme({ ink: "navy" })).toThrow('"navy" is not a color')
  expect(() => defineTheme({ pin: { dark: { card: "red;} *{" } } })).toThrow("is not a color")
  expect(() => defineTheme({ pin: { light: { "a:b": "#ffffff" } } })).toThrow("is not a color of the theme")
  expect(() => themeCss('x"]', defineTheme())).toThrow("is not a name")
})
test("its CSS holds light, dark and the material, and data-material on the same element comes first", () => {
  const css = themeCss("north", defineTheme({ brand: "#1d5fae", corner: 0.5, material: "glass" }))
  expect(css).toMatch(
    /^:root\[data-theme="north"\], \[data-theme="north"\] \{\n[^}]*--brand: #1d5fae;[^}]*--corner: 0\.5;/,
  )
  expect(css).toContain('.dark[data-theme="north"], .dark [data-theme="north"], [data-theme="north"] .dark {')
  expect(css).toMatch(/\[data-theme="north"\]:not\(\[data-material\]\) \{\n\s*--on-glass: 1;/)
  expect(themeCss("south", defineTheme())).not.toContain("--on-glass")
})
test.each(sampleThemes)("$title is readable, and keeps its brand", ({ input }) => {
  const theme: Theme = defineTheme(input)
  for (const mode of modes) expect(theme.report[mode].failing).toEqual([])
  expect(theme.report.light.isBrandKept).toBe(true)
})

test("the tint can be seen: at its end the grounds carry the brand, and more of it at every step", () => {
  /** How far a color is from gray, from 0 to 255. */
  const color = (hex: string) => {
    const parts = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16))
    return Math.max(...parts) - Math.min(...parts)
  }
  for (const brand of ["#1d5fae", "#0b6b50", "#b4532a", "#d6336c", "#f2c200"])
    for (const [mode, ground] of [
      ["light", "background"],
      ["light", "muted"],
      ["dark", "card"],
    ] as const) {
      const steps = [0, 0.25, 0.5, 0.75, 1].map((tint) => color(defineTheme({ brand, tint })[mode][ground]!))
      const name = `${brand} ${mode} ${ground}: ${steps.join(", ")}`
      expect(steps[0], name).toBeLessThanOrEqual(1)
      expect(steps.at(-1), name).toBeGreaterThanOrEqual(14)
      expect(steps, name).toEqual(steps.toSorted((a, b) => a - b))
    }
})
