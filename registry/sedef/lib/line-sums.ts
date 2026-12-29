import { readNumber, times } from "./money"

/** One line of an invoice or an offer. Its price is a whole number of the smallest unit of the currency, such as cents. */
export interface LineItem {
  id: string
  /** What it is. */
  text: string
  /** How many. Nothing means one. */
  quantity: number | null
  /** What is counted, such as "h" or "pcs". */
  unit?: string
  /** For one of them, without tax. */
  price: number | null
  /** In percent, such as 10. */
  discount?: number | null
  /** The id of a tax. */
  tax?: string
}
/** A tax that a line can have. */
export interface LineTax {
  id: string
  /** Such as "20%" or "0%, export". */
  name: string
  /** In percent, such as 20. */
  rate: number
}

/** What a line comes to: before its discount, and after it. */
export function lineSum({ quantity, price, discount }: LineItem) {
  const full = times(price ?? 0, quantity ?? 1)
  return { full, net: full - times(full, (discount ?? 0) / 100) }
}
/** Adds up lines. Each tax is worked out once from everything it is due on, so many small lines do not add many small roundings. */
export function sumLines(lines: LineItem[], taxes: LineTax[] = []) {
  let [net, discounts] = [0, 0]
  const bases = new Map<string, number>()
  for (const line of lines) {
    const sum = lineSum(line)
    net += sum.net
    discounts += sum.full - sum.net
    if (line.tax !== undefined) bases.set(line.tax, (bases.get(line.tax) ?? 0) + sum.net)
  }
  const due = taxes.map((tax) => {
    const base = bases.get(tax.id) ?? 0
    return { ...tax, base, amount: times(base, tax.rate / 100) }
  })
  return { net, discounts, taxes: due, total: due.reduce((sum, { amount }) => sum + amount, net) }
}

/** Reads "12 h" as twelve of the unit h. */
export function readQuantity(text: string, locale: string): Pick<LineItem, "quantity" | "unit"> {
  const all = text.trim()
  // It begins where nothing else of a unit stands before it, so that a very long text is read only once.
  const end = /(?<![\p{L}\p{M}\p{N}°µ²³/.])[\p{L}\p{M}\p{N}°µ²³/.]+$/u.exec(all)?.[0]
  const unit = end?.replace(/^[^\p{L}°µ]+/u, "") || undefined
  // In "12-pack" the dash is no minus.
  return { quantity: readNumber(unit ? all.slice(0, -unit.length).replace(/-$/, "") : all, locale), unit }
}
/** Whether nothing has been written in a line. A tax alone is nothing. */
export const isBlank = ({ text, quantity, unit, price, discount }: LineItem) =>
  !text.trim() && quantity === null && !unit && price === null && (discount ?? null) === null

/** What can be written in a line, in the order in which it is written. */
export type LineColumn = "text" | "quantity" | "price" | "discount" | "tax"

/**
 * Lays cells from a spreadsheet over lines, from one of their places on. A row with the names of the columns is left out. Lines that are
 * missing are made with newId. skipped counts what could not be read or had no place.
 */
export function layCells(
  lines: LineItem[],
  cells: string[][],
  at: { line: number; column: LineColumn },
  {
    columns,
    taxes = [],
    locale,
    readPrice,
    newLine,
  }: {
    columns: LineColumn[]
    taxes?: LineTax[]
    locale: string
    readPrice: (text: string) => number | null
    newLine: (lines: LineItem[]) => LineItem
  },
) {
  const first = columns.indexOf(at.column)
  let [skipped, written] = [0, 0]
  const read = (column: LineColumn | undefined, text: string): Partial<LineItem> | undefined => {
    if (column === "text") return { text }
    if (column === "quantity") {
      const found = readQuantity(text, locale)
      return found.quantity === null ? undefined : found
    }
    if (column === "tax") {
      const rate = readNumber(text, locale)
      const tax = taxes.find((one) => one.name === text) ?? taxes.find((one) => one.rate === rate)
      return tax && { tax: tax.id }
    }
    const value = column === "price" ? readPrice(text) : column && readNumber(text, locale)
    return value === null || !column ? undefined : { [column]: value }
  }
  const next = [...lines]
  let row = at.line
  cells.forEach((texts, index) => {
    if (texts.every((text) => !text)) return
    const found = texts.map((text, place) => (text ? read(columns[first + place], text) : {}))
    const numbers = found.filter((_, place) => texts[place] && columns[first + place] !== "text")
    // The names of columns stand above numbers and are none.
    if (index === 0 && cells.length > 1 && numbers.length > 0 && numbers.every((one) => one === undefined)) return
    skipped += found.filter((one) => one === undefined).length
    next[row] = Object.assign({}, next[row] ?? newLine(next), ...found)
    row++
    written++
  })
  return { lines: next, written, skipped }
}
