import { parse, type Rgb, wcagContrast } from "culori"
import { expect, test } from "vitest"
import { type Density, densities, tokens, toneFacets, tones } from "./theme.tokens"

const text = [
  ["foreground", "background"],
  ["foreground", "muted"],
  ["primary-foreground", "primary"],
  ["secondary-foreground", "secondary"],
  ["muted-foreground", "background"],
  ["muted-foreground", "muted"],
  ["muted-foreground", "popover"],
  ["popover-foreground", "popover"],
  ["destructive", "background"],
  ["destructive", "popover"],
  ["accent-foreground", "accent"],
  ["muted-foreground", "accent"],
  ["card-foreground", "card"],
  ["muted-foreground", "card"],
  ["brand-foreground", "brand"],
  ["brand", "background"],
  ["brand", "card"],
  ["foreground", "plate"],
  ["muted-foreground", "plate"],
] as const
const nonText = [
  ["input", "background"],
  ["input", "popover"],
  ["ring", "background"],
  ["ring", "popover"],
  ["brand", "popover"],
] as const

for (const theme of ["light", "dark"] as const) {
  const contrast = (a: string, b: string) => {
    const [first, second] = [tokens[theme][a], tokens[theme][b]]
    if (!first || !second || !parse(first) || !parse(second)) throw new Error(`${theme}: unknown color ${a} or ${b}`)
    return wcagContrast(first, second)
  }
  test.each(text)(`${theme}: %s on %s is readable text`, (a, b) => {
    expect(contrast(a, b)).toBeGreaterThanOrEqual(4.5)
  })
  // Badges, alerts and quiet destructive buttons put the color on a 10% tint of itself.
  test.each(
    ["success", "warning", "destructive"].flatMap((name) =>
      ["background", "popover"].map((surface) => [name, surface] as const),
    ),
  )(`${theme}: %s is readable on %s and on its own tint there`, (name, surface) => {
    expect(contrast(name, surface)).toBeGreaterThanOrEqual(4.5)
    const [color, base] = [parse(tokens[theme][name]!), parse(tokens[theme][surface]!)] as [Rgb, Rgb]
    const mix = (channel: "r" | "g" | "b") => color[channel] * 0.1 + base[channel] * 0.9
    expect(wcagContrast(color, { mode: "rgb", r: mix("r"), g: mix("g"), b: mix("b") })).toBeGreaterThanOrEqual(4.5)
  })
  test.each(nonText)(`${theme}: %s on %s is a visible boundary`, (a, b) => {
    expect(contrast(a, b)).toBeGreaterThanOrEqual(3)
  })
}
for (const theme of ["light", "dark"] as const) {
  const surfaces = ["background", "card", "popover"].map((name) => tokens[theme][name]!)
  test.each([1, 2, 3, 4, 5, 6])(`${theme}: category %i is readable on its own surface and on the page`, (number) => {
    const text = tokens.category[theme][`category-${number}`]!
    for (const surface of [tokens.category[theme][`category-${number}-surface`]!, ...surfaces])
      expect(wcagContrast(text, surface)).toBeGreaterThanOrEqual(4.5)
  })
  test.each(surfaces)(`${theme}: the agent mark is visible on %s`, (surface) => {
    expect(wcagContrast(tokens[theme].brand!, surface)).toBeGreaterThanOrEqual(3)
  })
}
for (const theme of ["light", "dark"] as const) {
  // axe cannot measure text that lies on facets, so this does.
  test.each(Object.keys(tones) as (keyof typeof tones)[])(
    `${theme}: the letter of an agent is readable on every facet of %s, and the facets are told apart`,
    (tone) => {
      const [chroma, hue] = tones[tone]
      const facets = toneFacets.map((part, index) => ({
        mode: "oklch" as const,
        l: Number(tokens.nacre[theme][`tone-${index + 1}`]),
        c: chroma * part,
        h: hue,
      }))
      for (const facet of facets)
        expect(wcagContrast(tokens.nacre[theme]["on-tone"]!, facet)).toBeGreaterThanOrEqual(4.5)
      expect(wcagContrast(facets[0]!, facets[2]!)).toBeGreaterThan(1.4)
      // The outline of the tile has to hold on a bed as well, whose fill is seen through onto the card.
      const { r, g, b, alpha } = parse(tokens[theme].bed!) as Rgb
      const card = parse(tokens[theme].card!) as Rgb
      const over = (part: number, under: number) => part * alpha! + under * (1 - alpha!)
      const bed: Rgb = { mode: "rgb", r: over(r, card.r), g: over(g, card.g), b: over(b, card.b) }
      for (const facet of facets) expect(wcagContrast(facet, bed)).toBeGreaterThan(1.12)
    },
  )
}
test("no length shrinks from one density to the next roomier one, the main ones grow, and all define the same ones", () => {
  expect(Object.keys(tokens.density)).toEqual(densities)
  const names = Object.keys(tokens.density.standard)
  for (const [place, density] of densities.entries()) {
    expect(Object.keys(tokens.density[density]), density).toEqual(names)
    const tighter = densities[place - 1]
    if (!tighter) continue
    for (const name of names.filter((one) => !one.endsWith("line-height"))) {
      const [from, to] = [tighter, density].map((one) => parseFloat(tokens.density[one][name]!)) as [number, number]
      if (["control-height", "row-height", "mark-size", "space-item"].includes(name))
        expect(to, `${density} ${name}`).toBeGreaterThan(from)
      else expect(to, `${density} ${name}`).toBeGreaterThanOrEqual(from)
    }
  }
})
test("the heights are the approved ones, and none is below the smallest allowed target", () => {
  const pixels = (density: Density) =>
    ["control-height", "row-height", "text-sm"].map((name) => parseFloat(tokens.density[density][name]!) * 16)
  expect(densities.map(pixels)).toEqual([
    [24, 24, 12],
    [28, 28, 12],
    [32, 34, 13],
    [36, 44, 14],
    [44, 56, 15],
  ])
  for (const density of densities)
    for (const name of ["control-height", "control-height-sm", "control-height-xs", "row-height"])
      expect(parseFloat(tokens.density[density][name]!) * 16).toBeGreaterThanOrEqual(24)
})
for (const theme of ["light", "dark"] as const) {
  test(`${theme}: text on frosted glass is readable with anything behind it`, () => {
    const colors = tokens[theme]
    const part = parseFloat(tokens.glass[theme]["glass-opacity"]!) / 100
    for (const behind of ["#000000", "#ffffff", colors.brand!]) {
      const [front, back] = [parse(colors.popover!), parse(behind)] as [Rgb, Rgb]
      const mix = (channel: "r" | "g" | "b") => front[channel] * part + back[channel] * (1 - part)
      for (const [text, color] of [
        ["popover-foreground", colors["popover-foreground"]],
        ["muted-foreground", tokens.glass[theme]["glass-muted-foreground"]],
      ] as const)
        expect(
          wcagContrast(color!, { mode: "rgb", r: mix("r"), g: mix("g"), b: mix("b") }),
          `${text} over ${behind}`,
        ).toBeGreaterThanOrEqual(4.5)
    }
  })
}
