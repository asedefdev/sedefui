import { latinDigits, minuses, numberIn } from "./masks"

/** One way to count or measure the same thing. */
export interface Unit {
  /** Such as "box". */
  value: string
  /** Its name in the choice, such as "Boxes". */
  name: string
  /** How many of the smallest unit are in it, such as 24. The amount itself is counted in the unit whose size is 1. */
  size: number
  /** It cannot be split, such as a piece. Only the unit with the size 1 needs it. */
  whole?: boolean
  /** Writes a number of them, such as "1 box" or "12 boxes". written is the number as it is read. */
  say: (written: string, many: number) => string
}

/** Sums like 0.1 * 3 leave crumbs behind the twelfth digit. */
const clean = (value: number) => (Number.isSafeInteger(value) ? value : Number(value.toPrecision(12)))
/** An amount in the smallest unit, from a number of another one. */
export const intoSmallest = (many: number, unit: Unit) => clean(many * unit.size)
/** How many of a unit an amount is. */
export const intoUnit = (amount: number, unit: Unit) => clean(amount / unit.size)
/** Whether an amount would split what cannot be split, such as 295.2 pieces. */
export const isSplit = (amount: number, smallest: Unit) => Boolean(smallest.whole) && !Number.isInteger(amount)

/** An amount as people would pack it, such as 2 pallets, 3 boxes and 8 pieces. The largest unit comes first. */
export function packed(amount: number, units: readonly Unit[]) {
  let rest = amount
  return units
    .toSorted((a, b) => b.size - a.size)
    .flatMap((unit) => {
      const many = unit.size === 1 ? clean(rest) : Math.floor(clean(rest / unit.size))
      rest = clean(rest - many * unit.size)
      return many > 0 ? [{ unit, many }] : []
    })
}

/** How numbers of any kind are written and typed in a language, with as many as six digits behind the point. */
export function numbersOf(locale: string) {
  const plain = (options?: Intl.NumberFormatOptions) =>
    new Intl.NumberFormat(locale, { ...options, numberingSystem: "latn" })
  const point = plain()
    .formatToParts(1.5)
    .find(({ type }) => type === "decimal")!.value
  const whole = plain({ maximumFractionDigits: 0 })
  const foreign = new RegExp(`[^\\d${point}]`, "g")
  /** Marks between the thousands, also while somebody still types. A second minus takes the first one away. */
  const shape = (text: string) => {
    const [before = "", ...rest] = latinDigits(text).replace(foreign, "").split(point)
    const digits = before.slice(0, 13)
    const isBelow = (text.match(minuses)?.length ?? 0) % 2 === 1
    return (
      (isBelow ? "-" : "") +
      (digits && whole.format(Number(digits))) +
      (rest.length ? point + rest.join("").slice(0, 6) : "")
    )
  }
  return {
    point,
    shape,
    valueOf: (text: string) => {
      const digits = text.replace(foreign, "").replace(point, ".")
      return /\d/.test(digits) ? Number(digits) * (text.startsWith("-") ? -1 : 1) || 0 : null
    },
    /** Four digits behind the point are enough to read, and a very small number keeps those that say something. */
    write: (value: number) =>
      plain({
        ...(value >= 1 || value === 0 ? { maximumFractionDigits: 4 } : { maximumSignificantDigits: 4 }),
      }).format(value),
    /** "1.250,5" and "1,250.5" are both read right. A single mark counts as the point, unless exactly three digits follow it and the language puts it between thousands. */
    read: (pasted: string) => {
      const found = numberIn(pasted, point, true)
      // The field holds no more than 13 digits. Cut off, it would be another number.
      if (!found || found.whole.replace(/^0+/, "").length > 13) return ""
      return shape((found.isBelow ? "-" : "") + found.whole + (found.part === undefined ? "" : point + found.part))
    },
  }
}
