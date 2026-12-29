import { addDays } from "@/registry/sedef/lib/time"
import type { TrendRow } from "@/registry/sedef/ui/trend-cell"

/** Sample numbers of a company of some size, for the examples. */

/** The same numbers on every load. */
export function dice(seed: number) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 2 ** 32
  }
}
/** Such as €412k and €7.4m. */
export const shortMoney =
  (locale = "en-GB") =>
  (value: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "EUR",
      notation: "compact",
      maximumFractionDigits: Math.abs(value) < 1e6 ? 0 : 1,
    }).format(value)
export const short = shortMoney()
export const count = (value: number) => new Intl.NumberFormat("en-GB").format(value)
/** With the right form of the word. */
export const plural = (value: number, one: string) => `${count(value)} ${one}${value === 1 ? "" : "s"}`

/* Cash that came in, by week. */
const wave = (at: number) => 1 + 0.13 * Math.sin((at / 13) * 2 * Math.PI) + (at % 13 === 12 ? 0.1 : 0)
const cashRoll = dice(41)
export const cash = Array.from({ length: 40 }, (_, at) => ({
  date: addDays("2026-03-30", at * 7),
  value: Math.round(
    (318000 + at * 2900) * wave(at) * (1 + (cashRoll() - 0.5) * 0.11) * (at === 17 ? 0.72 : at === 31 ? 1.21 : 1),
  ),
}))
/** The weeks after them, which nobody knows yet. */
export const cashAhead = Array.from({ length: 13 }, (_, at) => addDays("2026-03-30", (40 + at) * 7))
/** A plain guess: the way the last weeks went, with the wave of the quarter on it. Nobody guesses from less than ten weeks. */
export function expectCash(at: number, known: number) {
  if (known < 10) return undefined
  const from = Math.max(0, known - 20)
  const seen = cash.slice(from, known).map(({ value }, index) => [from + index, value / wave(from + index)] as const)
  const [mx, my] = [0, 1].map((side) => seen.reduce((sum, one) => sum + one[side]!, 0) / seen.length) as [
    number,
    number,
  ]
  const slope =
    seen.reduce((sum, [x, y]) => sum + (x - mx) * (y - my), 0) /
    (seen.reduce((sum, [x]) => sum + (x - mx) ** 2, 0) || 1)
  const value = (my + slope * 0.75 * (at - mx)) * wave(at)
  const wide = 34000 * Math.sqrt(1 + Math.max(0, at - known) / 3.2)
  return { value, low: value - wide, high: value + wide }
}

export const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
]
const cost = (name: string, base: number, turns: number[], note: string, seed: number): TrendRow => {
  const roll = dice(seed)
  return { id: name, name, note, values: turns.map((turn) => Math.round(base * turn * (0.985 + roll() * 0.03))) }
}
export const costs = [
  cost(
    "Freight",
    412000,
    [1, 1.02, 0.99, 1.04, 1.06, 1.05, 1.12, 1.18, 1.16, 1.24, 1.31, 1.52],
    "Up since July. Two carriers raised their prices, and in December two shipments went by air.",
    3,
  ),
  cost(
    "Materials",
    1840000,
    [1, 1.01, 1.03, 1.02, 1.0, 1.02, 1.03, 1.04, 1.03, 1.05, 1.05, 1.09],
    "Quiet all year. The step in December is the new price of steel.",
    9,
  ),
  cost(
    "Energy",
    326000,
    [1.3, 1.26, 1.12, 1.0, 0.9, 0.86, 0.88, 0.87, 0.92, 1.04, 1.18, 0.98],
    "Follows the winter, except in December. The new tariff began on the first.",
    5,
  ),
  cost(
    "Overtime",
    96000,
    [1, 0.8, 0.9, 0.7, 0.75, 0.6, 0.5, 0.45, 0.8, 1.1, 1.2, 1.9],
    "Doubled in the last quarter. Most of it is one order in Bilecik.",
    12,
  ),
  cost(
    "Software",
    148000,
    [1, 1, 1.02, 1.02, 1.02, 1.1, 1.1, 1.1, 1.1, 0.94, 0.94, 0.93],
    "Fell in October, when 140 unused seats were given back.",
    21,
  ),
  cost(
    "Travel",
    74000,
    [0.8, 0.9, 1.2, 1.1, 1.3, 1.1, 0.5, 0.4, 1.3, 1.4, 1.2, 0.6],
    "Goes up and down with the fairs. Nothing unusual in it.",
    33,
  ),
]
