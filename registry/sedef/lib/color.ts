import { contrast, lch, toLch } from "./define-theme"

/** A color as somebody feels it out: its hue in degrees, and how strong and how light it is, from 0 to 1. */
export interface Hsv {
  h: number
  s: number
  v: number
}
const hexOf = (rgb: number[]) =>
  `#${rgb
    .map((one) =>
      Math.min(255, Math.max(0, Math.round(one)))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`

/** Reads "#1D5FAE", "1d5fae", "rgb(29, 95, 174)" and "29 95 174" as "#1d5fae". isWhole says that nothing follows, because the start of a color can be a color itself. */
export function readColor(text: string, isWhole = true): string | undefined {
  const plain = text.trim().toLowerCase()
  const digits = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/.exec(plain)?.[1]
  if (digits?.length === 6) return `#${digits}`
  if (digits) return isWhole ? `#${[...digits].map((one) => one + one).join("")}` : undefined
  const inside = /^rgba?\(([^)]*)\)$/.exec(plain)?.[1] ?? (isWhole ? plain : "")
  const parts = /^\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})(?:[\s,/]+(?:1|1\.0|100%))?\s*$/
    .exec(inside)
    ?.slice(1)
    .map(Number)
  return parts?.every((one) => one <= 255) ? hexOf(parts) : undefined
}

/** Out of "#1d5fae". A gray has no hue, and black has no strength either, so those of before stay. */
export function hsvOf(hex: string, before: Hsv = { h: 0, s: 0, v: 0 }): Hsv {
  const [r, g, b] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255) as [number, number, number]
  const [v, least] = [Math.max(r, g, b), Math.min(r, g, b)]
  const span = v - least
  if (v === 0) return { ...before, v }
  if (span === 0) return { h: before.h, s: 0, v }
  const sixth = v === r ? (g - b) / span : v === g ? 2 + (b - r) / span : 4 + (r - g) / span
  return { h: (sixth * 60 + 360) % 360, s: span / v, v }
}
/** Back to "#1d5fae". */
export function hexOfHsv({ h, s, v }: Hsv): string {
  const part = (at: number) => {
    const k = (at + h / 60) % 6
    return 255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))
  }
  return hexOf([part(5), part(3), part(1)])
}

/** From here on words can be read on a color, as WCAG 2 asks for (level AA). */
export const readable = 4.5
/** The same color, only as much lighter or darker as it takes to read the words on it. None, if they cannot be read on any. */
export function nearestReadable(color: string, words: string, least = readable): string | undefined {
  if (contrast(color, words) >= least) return color
  const { l, c, h } = toLch(color)
  for (let way = 0.002; way <= 1; way += 0.002) {
    const both = [l - way, l + way].filter((one) => one >= 0 && one <= 1).map((one) => lch(one, c, h))
    // Where both would do, the one that can be read better.
    const best = both.sort((a, b) => contrast(b, words) - contrast(a, words))[0]
    if (best && contrast(best, words) >= least) return best
  }
  return undefined
}
/** Where words begin to be readable among all colors of a hue: how light it is there, for each strength. Where that never changes, there is no point. */
export function readableFrom(h: number, words: string, least = readable, steps = 32): { s: number; v: number }[] {
  return Array.from({ length: steps + 1 }, (_, at) => at / steps).flatMap((s) => {
    const passes = (v: number) => contrast(hexOfHsv({ h, s, v }), words) >= least
    const atDark = passes(0)
    if (passes(1) === atDark) return []
    let [low, high] = [0, 1]
    for (let i = 0; i < 9; i++) {
      const middle = (low + high) / 2
      if (passes(middle) === atDark) low = middle
      else high = middle
    }
    return [{ s, v: (low + high) / 2 }]
  })
}
