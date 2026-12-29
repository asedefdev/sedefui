import { expect, test } from "vitest"
import { randomFrom } from "@/registry/test/random"
import { layCells, type LineColumn, type LineItem, lineSum, readQuantity, sumLines } from "./line-sums"
import { moneyOf } from "./money"

const line = (more: Partial<LineItem>): LineItem => ({ id: "a", text: "", quantity: null, price: null, ...more })
const taxes = [
  { id: "full", name: "20%", rate: 20 },
  { id: "low", name: "10%", rate: 10 },
]

test("a line without a quantity is one, and its discount is rounded once", () => {
  expect(lineSum(line({ price: 8500 })).net).toBe(8500)
  expect(lineSum(line({ price: 333, quantity: 3, discount: 12.5 }))).toEqual({ full: 999, net: 874 })
  expect(lineSum(line({}))).toEqual({ full: 0, net: 0 })
})
test("a tax is worked out once from all it is due on", () => {
  // One by one each of them would lose its half cent or win one.
  const lines = [1, 2, 3].map((id) => line({ id: String(id), price: 333, tax: "low" }))
  expect(sumLines(lines, taxes)).toMatchObject({ net: 999, total: 1099 })
  expect(sumLines([line({ price: 1000, tax: "full" }), line({ price: 500 })], taxes).total).toBe(1700)
})
test("a quantity brings its unit", () => {
  expect(readQuantity("12 h", "en")).toEqual({ quantity: 12, unit: "h" })
  expect(readQuantity("2,5m²", "tr")).toEqual({ quantity: 2.5, unit: "m²" })
  expect(readQuantity("40", "en")).toEqual({ quantity: 40, unit: undefined })
  expect(readQuantity("١٢ ساعة", "ar")).toEqual({ quantity: 12, unit: "ساعة" })
})
test("cells from a spreadsheet lie over lines, without their heading", () => {
  let made = 0
  const how = {
    columns: ["text", "quantity", "price", "tax"] as LineColumn[],
    taxes,
    locale: "en",
    readPrice: moneyOf("en", "EUR").read,
    newLine: () => line({ id: `new ${++made}` }),
  }
  const cells = [
    ["Item", "Qty", "Unit price", "VAT"],
    ["Bearing", "40 pcs", "12.40", "20%"],
    ["Freight", "1", "€1,180", "8%"],
  ]
  const { lines, written, skipped } = layCells([line({ text: "First" })], cells, { line: 1, column: "text" }, how)
  expect(lines).toEqual([
    line({ text: "First" }),
    line({ id: "new 1", text: "Bearing", quantity: 40, unit: "pcs", price: 1240, tax: "full" }),
    line({ id: "new 2", text: "Freight", quantity: 1, price: 118000, unit: undefined }),
  ])
  expect([written, skipped]).toEqual([2, 1])
  // Only prices, from the second column on.
  expect(
    layCells([line({})], [["5"], ["6"]], { line: 0, column: "price" }, how).lines.map(({ price }) => price),
  ).toEqual([500, 600])
})
test("a dash between a number and its unit is no minus", () => {
  expect(readQuantity("12-pack", "en")).toEqual({ quantity: 12, unit: "pack" })
  expect(readQuantity("-12 h", "en")).toEqual({ quantity: -12, unit: "h" })
  expect(readQuantity("1.5kg", "en")).toEqual({ quantity: 1.5, unit: "kg" })
  expect(readQuantity("12", "en")).toEqual({ quantity: 12, unit: undefined })
})
test("a long pasted text is read at once", () => {
  const start = performance.now()
  for (const text of ["a", "a.", "é"]) readQuantity(`${text.repeat(50_000)}!`, "en")
  expect(performance.now() - start).toBeLessThan(500)
})
test("the total is always what stands above it, and a credit is as large as its invoice", () => {
  const random = randomFrom(4)
  const taxes = [
    { id: "a", name: "", rate: 20 },
    { id: "b", name: "", rate: 7.7 },
  ]
  for (let turn = 0; turn < 500; turn++) {
    const lines = random.list(0, 12, (at) => ({
      id: String(at),
      text: "",
      quantity: random.pick([null, random.whole(0, 50), random.whole(0, 5000) / 100]),
      price: random.pick([null, random.whole(-500, 1e6)]),
      discount: random.pick([null, 10, 33.33, 100]),
      tax: random.pick(["a", "b", undefined]),
    }))
    const { net, discounts, taxes: due, total } = sumLines(lines, taxes)
    const add = (all: number[]) => all.reduce((sum, one) => sum + one, 0)
    expect(net).toBe(add(lines.map((line) => lineSum(line).net)))
    expect(net + discounts).toBe(add(lines.map((line) => lineSum(line).full)))
    expect(total).toBe(net + add(due.map(({ amount }) => amount)))
    const credit = lines.map((line) => ({ ...line, price: line.price && -line.price }))
    expect(sumLines(credit, taxes).total + total).toBe(0)
  }
})
