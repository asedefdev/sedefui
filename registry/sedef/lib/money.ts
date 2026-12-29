import { numberIn } from "./masks"

/** Half a cent goes up, and below zero it goes down, so that a credit is as large as the invoice it takes back. */
const near = (value: number) => (value < 0 ? -Math.round(-value) : Math.round(value))
const tidy = (value: number) => (Object.is(value, -0) ? 0 : value)

/** What was typed or pasted as plain digits with a point, such as "1250.5". Nothing if there is no number in it. */
function plainNumber(text: string, point: string, isFine: boolean) {
  const found = numberIn(text, point, isFine)
  return found && `${found.isBelow ? "-" : ""}${found.whole || "0"}.${found.part || "0"}`
}
/** What is larger than any amount can not be counted exactly, and is no number. */
const counted = (value: number) => (Math.abs(value) <= Number.MAX_SAFE_INTEGER ? tidy(value) : null)
const pointOf = (locale: string) =>
  new Intl.NumberFormat(locale, { numberingSystem: "latn" }).formatToParts(1.5).find(({ type }) => type === "decimal")!
    .value

/** Reads a number as people type or paste it: "12.500,50", "12,500.50", "12 500" and "(40)" are all right, in any language. */
export function readNumber(text: string, locale: string) {
  const plain = plainNumber(text, pointOf(locale), true)
  return plain === undefined ? null : counted(Number(plain))
}

/** How amounts of a currency are kept, read and written. They are whole numbers of its smallest unit, such as cents, so that sums never drift. The yen has no smaller unit, and the dinar of Kuwait has a thousand. */
export function moneyOf(locale: string, currency: string) {
  const full = new Intl.NumberFormat(locale, { style: "currency", currency, currencyDisplay: "narrowSymbol" })
  const { maximumFractionDigits: digits = 2 } = full.resolvedOptions()
  const plain = new Intl.NumberFormat(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits })
  const whole = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: 0,
  })
  const point = pointOf(locale)
  const size = 10 ** digits
  const minus = (text: string) => text.replace("-", "−")
  return {
    digits,
    /** How many of the smallest unit make one. */
    size,
    /** With its sign, such as "€1,250.50". */
    say: (amount: number) => minus(full.format(tidy(amount / size))),
    /** Without the cents, for where there is little room. */
    round: (amount: number) => minus(whole.format(tidy(near(amount / size)))),
    /** With a plus or a minus before it, such as "+€40.00". */
    change: (amount: number) => (amount > 0 ? "+" : amount < 0 ? "−" : "") + full.format(Math.abs(amount) / size),
    /** Only the number, for a column under the name of the currency. */
    write: (amount: number) => minus(plain.format(tidy(amount / size))),
    /** Nothing if there is no number in it. */
    read: (text: string) => {
      const found = plainNumber(text, point, digits === 3)
      return found === undefined ? null : counted(near(Number(`${found}e${digits}`)))
    },
  }
}

/** An amount times a number such as 2.5 hours or 0.2, rounded once at the end. */
export function times(amount: number, by: number) {
  const scale = 1_000_000
  const exact = BigInt(amount) * BigInt(Math.round(by * scale))
  const [size, isLess] = [exact < 0n ? -exact : exact, exact < 0n]
  const rounded = Number((size + BigInt(scale / 2)) / BigInt(scale))
  return isLess ? tidy(-rounded) : rounded
}
