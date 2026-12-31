import { throughGlass } from "./glass"

/** Colors by the name of their variable, without the dashes in front. */
type Colors = Record<string, string>

/** What a theme is made from. Everything else is worked out from it. */
export interface ThemeInput {
  /** The color of your brand, such as "#1d5fae". Without one, ink takes its place. */
  brand?: string
  /** How much of the brand is in the grays: none at 0, and at 1 as much as they can carry and still be a ground. Most themes want less than 0.4. */
  tint?: number
  /** The hue of that tint in degrees. It is that of the brand unless you say otherwise. */
  hue?: number
  /** The color of the text, such as a deep tone of your brand. Beds and data take it along, and in the dark it becomes a light tone of the same hue. */
  ink?: string
  /** From 0, sharp, to 1, a capsule. */
  corner?: number
  /** What floats above the page. Everything else is solid in both. Without one, the theme leaves it as it is around it. */
  material?: "solid" | "glass"
  /** Stronger text, and an edge around fields, for people who need it. */
  contrast?: "normal" | "more"
  /** Colors to use exactly as they are. The report says which text they make hard to read. */
  pin?: { light?: Colors; dark?: Colors }
}
/** How well the colors of a theme can be read. */
export interface ThemeReport {
  /** The pair of text and ground with the least contrast. */
  lowest: { ratio: number; text: string; ground: string }
  /** Every pair below 4.5. Only a pinned color can put one here. */
  failing: { ratio: number; text: string; ground: string }[]
  /** Whether the brand is used as given. If not, it became as much lighter or darker as it takes to be readable. */
  isBrandKept: boolean
}
/** The finished colors of a theme for both modes. */
export interface Theme {
  light: Colors
  dark: Colors
  /** What is the same in both. */
  shared: Colors
  report: { light: ThemeReport; dark: ThemeReport }
}

/** The one switch of the material. In solid it has no value, so whatever counts with it falls back to what is solid. */
export const materials: Record<"solid" | "glass", Colors> = {
  solid: { "on-glass": "initial" },
  glass: { "on-glass": "1" },
}

type Rgb = [number, number, number]
const clamp = (x: number) => Math.min(1, Math.max(0, x))
const toLinear = (x: number) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)
const toGamma = (x: number) => (x <= 0.0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - 0.055)
const rgbOf = (hex: string) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255) as Rgb
const byte = (x: number) =>
  Math.round(clamp(x) * 255)
    .toString(16)
    .padStart(2, "0")
const hexOf = (rgb: number[]) => `#${rgb.map(byte).join("")}`

function luminance(hex: string) {
  const [r, g, b] = rgbOf(hex).map(toLinear) as Rgb
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
/** The contrast of two colors as WCAG counts it, from 1 to 21. */
export function contrast(a: string, b: string) {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y) as [number, number]
  return (light + 0.05) / (dark + 0.05)
}
/** What is seen when a lies on b and only part of a is there. */
const over = (a: string, b: string, part: number) => {
  const below = rgbOf(b)
  return hexOf(rgbOf(a).map((x, i) => x * part + below[i]! * (1 - part)))
}

/** A color by how light it is from 0 to 1, how strong, and its hue in degrees, as OKLCH counts them. */
export interface Lch {
  l: number
  c: number
  h: number
}
/** Into OKLCH. It takes a color such as "#1d5fae". */
export function toLch(hex: string): Lch {
  const [r, g, b] = rgbOf(hex).map(toLinear) as Rgb
  const x = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const y = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const z = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const [p, q] = [
    1.9779984951 * x - 2.428592205 * y + 0.4505937099 * z,
    0.0259040371 * x + 0.7827717662 * y - 0.808675766 * z,
  ]
  return {
    l: 0.2104542553 * x + 0.793617785 * y - 0.0040720468 * z,
    c: Math.hypot(p, q),
    h: ((Math.atan2(q, p) * 180) / Math.PI + 360) % 360,
  }
}
/** From OKLCH, where equal steps look equal. */
export function lch(l: number, c: number, h: number): string {
  const [p, q] = [c * Math.cos((h * Math.PI) / 180), c * Math.sin((h * Math.PI) / 180)]
  const x = (l + 0.3963377774 * p + 0.2158037573 * q) ** 3
  const y = (l - 0.1055613458 * p - 0.0638541728 * q) ** 3
  const z = (l - 0.0894841775 * p - 1.291485548 * q) ** 3
  const rgb = [
    4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z,
    -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z,
    -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z,
  ]
  // A screen cannot show every strong color. Less of it, at the same lightness, looks closest.
  if (rgb.some((one) => one < -0.0005 || one > 1.0005) && c > 0.001) return lch(l, c - 0.002, h)
  return hexOf(rgb.map((one) => toGamma(clamp(one))))
}
/** The same color, only as much lighter or darker as it takes to pass. */
function until(hex: string, step: number, passes: (color: string) => boolean) {
  const { l, c, h } = toLch(hex)
  for (let i = 0; i <= 100; i++) {
    const color = i === 0 ? hex : lch(clamp(l + step * i), c, h)
    if (passes(color)) return color
  }
  return step > 0 ? "#ffffff" : "#000000"
}
const between = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180)
const [white, ink] = ["#ffffff", "#14161b"]
/** Status text lies on this much of itself. */
const status = 0.16
const readable = 4.5
/** Ink has to stay clearly stronger than the supporting text beside it, and be readable through glass. */
const strong = 11

const passes = (color: string, grounds: string[], least = readable) =>
  grounds.every((ground) => contrast(color, ground) >= least)
/** The text that glass makes stronger. */
export const textsOnGlass = ["muted-foreground", "destructive", "success", "warning", "brand-text"]
/**
 * Glass for a set of colors: as clear as text on it allows, with anything from black to white behind it. Its text gets a little stronger, so that it can be clear.
 * The tint is for where the browser bends light and keeps what is behind light or dark enough. The opacity is for the frosted glass of all others.
 */
export function glassFor(colors: Colors, isDark: boolean, isStrong = false): { colors: Colors; grounds: string[] } {
  const [popover, foreground] = [colors.popover!, colors.foreground!]
  // The corners of all colors a screen can show. Any other lies between them.
  const extremes = [
    colors.brand!,
    ...["00", "ff"].flatMap((r) => ["00", "ff"].flatMap((g) => ["00", "ff"].map((b) => `#${r}${g}${b}`))),
  ]
  const [tint, step, mode] = [isStrong ? 100 : 14, isDark ? 0.01 : -0.01, isDark ? "dark" : "light"] as const
  const behindLens = extremes.map((behind) => hexOf(throughGlass(mode, rgbOf(behind))))
  const withBed = (behind: string[], percent: number) =>
    behind
      .map((one) => over(popover, one, percent / 100))
      .flatMap((ground) => [ground, over(foreground, ground, isDark ? 0.11 : 0.085)])
  const soft = toLch(colors["muted-foreground"]!)
  const strongest = lch(isDark ? 0.92 : 0.35, soft.c, soft.h)
  let percent = isStrong ? 100 : 40
  while (percent < 100 && ![strongest, foreground].every((text) => passes(text, withBed(extremes, percent)))) percent++
  const grounds = [...withBed(behindLens, tint), ...withBed(extremes, percent)]
  const texts = textsOnGlass.map((name) => [
    `glass-${name}`,
    until(colors[name]!, step, (color) => passes(color, grounds)),
  ])
  return {
    colors: {
      "glass-opacity": `${percent}%`,
      "glass-tint": `${tint}%`,
      "glass-curve": `url("#sedef-glass-${mode}")`,
      ...Object.fromEntries(texts),
    },
    grounds,
  }
}

function colorsFor(input: ThemeInput, isDark: boolean): { colors: Colors; report: ThemeReport } {
  const { brand, tint: much = 0.14, contrast: wish = "normal" } = input
  const isStrong = wish === "more"
  const own = brand === undefined ? undefined : toLch(brand)
  const hue = input.hue ?? own?.h ?? 265
  // On a dark ground the same tint looks much stronger, and warm ones turn to mud.
  const gray = (l: number, part = 1) => lch(l, much * (isDark ? 0.0275 : 0.055) * part, hue)
  const step = isDark ? 0.01 : -0.01
  // Near white there is no room for color. Past 0.4 the light grounds get a little deeper to carry it, and the text takes less of it.
  const deep = isDark || isStrong ? 0 : clamp((much - 0.4) / 0.6)
  const inText = 1.2 - 0.5 * deep

  const background = isDark ? gray(isStrong ? 0 : 0.135) : gray(0.985 - 0.022 * deep, 0.25 + 0.1 * deep)
  const muted = isDark ? gray(isStrong ? 0.1 : 0.17, 0.9) : gray(0.958 - 0.026 * deep, 0.45 + 0.1 * deep)
  const card = isDark ? gray(isStrong ? 0.12 : 0.205) : white
  const popover = isDark ? gray(isStrong ? 0.16 : 0.25, 1.1) : white
  const secondary = isDark ? gray(0.265, 1.1) : gray(0.95 - 0.026 * deep, 0.5 + 0.1 * deep)
  const accent = isDark ? gray(0.31, 1.1) : gray(0.935 - 0.026 * deep, 0.6 + 0.1 * deep)
  const pins = input.pin?.[isDark ? "dark" : "light"] ?? {}
  // Who asks for more contrast gets black and white.
  const tone = input.ink === undefined || isStrong ? undefined : toLch(input.ink)
  const plate =
    pins.plate ?? (!isDark ? white : tone ? lch(0.4, Math.min(tone.c * 0.8, 0.055), tone.h) : gray(0.4, 1.2))
  const [bed, bedHover] = isDark ? [0.11, 0.17] : [0.085, 0.13]
  const grounds = [background, muted, card, popover]
  const plain = isDark ? gray(isStrong ? 1 : 0.965, 0.25) : gray(isStrong ? 0 : 0.2, inText)
  const inked = tone && (isDark ? lch(0.94, Math.min(tone.c * 0.4, 0.03), tone.h) : input.ink!.toLowerCase())
  const foreground = pins.foreground ?? (inked ? until(inked, step, (color) => passes(color, grounds, strong)) : plain)
  const second = own ? own.h + (own.h < 110 ? -45 : 48) : 325
  const washes = [
    pins["wash-1"] ??
      (own
        ? lch(isDark ? 0.32 : 0.895, Math.min(own.c, isDark ? 0.05 : 0.042), own.h)
        : lch(isDark ? 0.32 : 0.9, 0.034, 235)),
    pins["wash-2"] ?? lch(isDark ? 0.29 : 0.91, Math.min(own?.c ?? 1, isDark ? 0.036 : 0.034), second),
  ] as const
  const beds = grounds.map((ground) => over(foreground, ground, bedHover))

  /** Text on a color: white if it can be read, or else ink. */
  const on = (color: string) =>
    contrast(white, color) >= readable || contrast(white, color) > contrast(ink, color) ? white : ink
  const main =
    pins.brand ??
    until(
      brand?.toLowerCase() ?? foreground,
      step,
      (color) => passes(color, grounds, 3) && contrast(on(color), color) >= readable,
    )

  const soft = until(isDark ? gray(isStrong ? 0.9 : 0.785, 0.7) : gray(isStrong ? 0.33 : 0.46, inText), step, (color) =>
    passes(color, [...grounds, ...washes, ...beds, secondary, accent, plate]),
  )

  // A brand that is red itself must not look like danger.
  const danger = own && own.c > 0.05 && between(own.h, 27) < 28 ? 8 : 27
  const statusColor = (h: number) =>
    until(lch(isDark ? 0.82 : 0.45, isDark ? 0.12 : 0.13, h), step, (color) =>
      grounds.every((ground) => passes(color, [ground, over(color, ground, status)])),
    )
  const brandText = until(main, step, (color) =>
    grounds.every((ground) => passes(color, [ground, over(color, ground, 0.22)])),
  )
  const colors: Colors = {
    background,
    foreground,
    card,
    popover,
    secondary,
    muted,
    accent,
    plate,
    "muted-foreground": soft,
    "card-foreground": foreground,
    "popover-foreground": foreground,
    "secondary-foreground": foreground,
    "accent-foreground": foreground,
    primary: main,
    "primary-foreground": on(main),
    brand: main,
    "brand-foreground": on(main),
    "brand-text": brandText,
    ring: main,
    border: isDark ? gray(0.29) : gray(0.92, 0.5),
    input: until(isDark ? gray(0.55) : gray(0.64), step, (color) => passes(color, grounds, 3)),
    destructive: statusColor(danger),
    success: statusColor(155),
    warning: statusColor(72),
    overlay: isDark ? "#00000099" : `${lch(0.16, much * 0.05, hue)}66`,
    bed: foreground + byte(bed),
    "bed-hover": foreground + byte(bedHover),
    "wash-1": washes[0],
    "wash-2": washes[1],
    // How much light falls on a surface in the color of the brand. Ink in the dark is white, and needs more to show it.
    "nacre-on-ink": isDark && luminance(main) > 0.4 ? "0.75" : "0.36",
    ...(isStrong && { edge: "var(--input)", "edge-invalid": "var(--destructive)", "edge-focus": "var(--ring)" }),
    ...pins,
  }
  const glass = glassFor(colors, isDark, isStrong)
  Object.assign(colors, glass.colors, pins)

  const solid = (name: string) => colors[name]!
  const pages = ["background", "muted", "card", "popover"]
  const pairs = [
    ...pages.flatMap((ground) =>
      ["foreground", "muted-foreground", "destructive", "success", "warning", "brand-text"].map((text) => [
        text,
        ground,
      ]),
    ),
    ...["plate", "wash-1", "wash-2"].flatMap((ground) => [
      ["foreground", ground],
      ["muted-foreground", ground],
    ]),
    ["muted-foreground", "secondary"],
    ["muted-foreground", "accent"],
    ...["card", "popover", "secondary", "accent", "primary", "brand"].map((ground) => [`${ground}-foreground`, ground]),
  ].map(([text, ground]) => ({ text: text!, ground: ground!, ratio: contrast(solid(text!), solid(ground!)) }))
  const glassPairs = ["foreground", "glass-muted-foreground"].map((text) => ({
    text,
    ground: "glass",
    ratio: Math.min(...glass.grounds.map((ground) => contrast(solid(text), ground))),
  }))
  const all = [...pairs, ...glassPairs].sort((a, b) => a.ratio - b.ratio)
  return {
    colors,
    report: {
      lowest: all[0]!,
      failing: all.filter(({ ratio }) => ratio < readable),
      isBrandKept: brand === undefined || solid("brand").toLowerCase() === brand.toLowerCase(),
    },
  }
}

/** A whole theme, light and dark, from as little as one color. It has no dependencies and takes about a millisecond, so it can run while the app does. */
export function defineTheme(input: ThemeInput = {}): Theme {
  const colors = [
    input.brand,
    input.ink,
    ...Object.values(input.pin?.light ?? {}),
    ...Object.values(input.pin?.dark ?? {}),
  ]
  for (const color of colors)
    if (color !== undefined && !/^#[0-9a-f]{6}$/i.test(color))
      throw new Error(`"${color}" is not a color such as "#1d5fae".`)
  for (const name of Object.keys({ ...input.pin?.light, ...input.pin?.dark }))
    if (!/^[a-z][a-z0-9-]*$/.test(name)) throw new Error(`"${name}" is not a color of the theme, such as "brand".`)
  const [light, dark] = [colorsFor(input, false), colorsFor(input, true)]
  const { corner = 1, material } = input
  return {
    light: light.colors,
    dark: dark.colors,
    shared: {
      corner: String(corner),
      ...(material && materials[material]),
    },
    report: { light: light.report, dark: dark.report },
  }
}

const rules = (
  name: string,
  { light, dark, shared: { corner, ...material } }: Theme,
): [selector: string, values: Colors][] => {
  const here = `[data-theme="${name}"]`
  return [
    // On the page it has to win over the default theme, wherever it stands in the CSS.
    [`:root${here}, ${here}`, { ...light, corner: corner! }],
    // The dark class stands on the page, on the element itself, or on a part of it.
    [`.dark${here}, .dark ${here}, ${here} .dark`, dark],
    // data-material on the same element comes first.
    ...(Object.keys(material).length > 0 ? [[`${here}:not([data-material])`, material] as [string, Colors]] : []),
  ]
}
/** The theme by selector and variable, as the css of a registry item takes it. */
export const themeVariables = (name: string, theme: Theme): Record<string, Colors> =>
  Object.fromEntries(
    rules(name, theme).map(([selector, values]) => [
      selector,
      Object.fromEntries(Object.entries(values).map(([key, value]) => [`--${key}`, value])),
    ]),
  )

/** The theme as CSS. It applies wherever data-theme has this name, on the page or on a part of it. */
export function themeCss(name: string, theme: Theme): string {
  if (!/^[a-z][a-z0-9-]*$/.test(name)) throw new Error(`"${name}" is not a name such as "corporate" or "north-bank".`)
  return Object.entries(themeVariables(name, theme))
    .map(
      ([selector, values]) =>
        `${selector} {\n${Object.entries(values)
          .map(([key, value]) => `  ${key}: ${value};`)
          .join("\n")}\n}\n`,
    )
    .join("\n")
}
