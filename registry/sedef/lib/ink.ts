import type * as React from "react"

/**
 * How dark a place is that stands for an amount, from 0 to 1, and which words can be read on it. In the middle neither light nor dark
 * words can be read well, so no place is that dark.
 */
export function inkOf(share: number, from = 4, to = 86) {
  const even = from + Math.min(1, Math.max(0, share)) * (to - from)
  const half = (from + to) / 2
  const ink =
    even < half ? from + ((even - from) * (42 - from)) / (half - from) : 57 + ((even - half) * (to - 57)) / (to - half)
  return { ink: Math.round(ink), isDark: ink > 50 }
}
/** Turns ink into a color, over whatever lies below. */
export const inkStyle = (ink: number) => ({ "--ink": `${ink}%` }) as React.CSSProperties

/**
 * The same with the class for words that stand on it at all times. In a dark theme they have to turn dark earlier than in a light one,
 * and just before that neither kind can be read, so no place is that dark either.
 */
export function readableInk(share: number) {
  const { ink, isDark } = inkOf(share)
  const isMiddle = !isDark && ink > 30
  return {
    ink: isDark ? ink : isMiddle ? Math.max(37, ink) : Math.min(23, ink),
    words: isDark
      ? "text-background"
      : isMiddle
        ? "text-[light-dark(var(--foreground),var(--background))]"
        : "text-foreground",
  }
}
