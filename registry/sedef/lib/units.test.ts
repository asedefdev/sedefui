import { expect, test } from "vitest"
import { intoSmallest, intoUnit, isSplit, numbersOf, packed, type Unit } from "./units"

const unit = (value: string, size: number, whole?: boolean): Unit => ({
  value,
  name: value,
  size,
  whole,
  say: (written) => `${written} ${value}`,
})
const [piece, box, pallet] = [unit("piece", 1, true), unit("box", 24), unit("pallet", 960)]
const said = (amount: number) =>
  packed(amount, [piece, box, pallet])
    .map(({ unit, many }) => unit.say(String(many), many))
    .join(", ")

test("the same amount in another unit", () => {
  expect(intoSmallest(12, box)).toBe(288)
  expect(intoUnit(288, box)).toBe(12)
  expect(intoSmallest(0.1, unit("t", 3))).toBe(0.3)
  const pound = unit("lb", 0.45359237)
  expect(intoUnit(intoSmallest(12, pound), pound)).toBe(12)
})

test("an amount as it would be packed", () => {
  expect(said(2000)).toBe("2 pallet, 3 box, 8 piece")
  expect(said(288)).toBe("12 box")
  expect(said(5)).toBe("5 piece")
  expect(said(0)).toBe("")
})

test("knows what cannot be split", () => {
  expect(isSplit(295.2, piece)).toBe(true)
  expect(isSplit(295, piece)).toBe(false)
  expect(isSplit(0.5, unit("kg", 1))).toBe(false)
})

test("numbers are written and read as in the language", () => {
  const [english, turkish] = [numbersOf("en"), numbersOf("tr")]
  expect(english.shape("1234567.5")).toBe("1,234,567.5")
  expect(english.shape("12.")).toBe("12.")
  expect(turkish.shape("1250,5")).toBe("1.250,5")
  expect(turkish.valueOf("1.250,5")).toBe(1250.5)
  expect(english.valueOf("")).toBeNull()
  expect(english.write(12.291666667)).toBe("12.2917")
  expect(english.write(0.000123456)).toBe("0.0001235")
})

test("a pasted number is read whatever its marks are", () => {
  for (const locale of ["en", "tr"])
    for (const text of ["1.250,5", "1,250.5", "1250.5", "1 250,5 kg"])
      expect(numbersOf(locale).valueOf(numbersOf(locale).read(text))).toBe(1250.5)
  expect(numbersOf("en").read("1,250")).toBe("1,250")
  expect(numbersOf("tr").read("1.250")).toBe("1.250")
  expect(numbersOf("en").read("1.250.000")).toBe("1,250,000")
})
test("the Arabic mark is the point, and not nothing", () => {
  for (const locale of ["en", "tr", "ar"]) {
    const { read, valueOf } = numbersOf(locale)
    expect(valueOf(read("١٢٫٥"))).toBe(12.5)
    expect(valueOf(read("١٢٫٥٠٠"))).toBe(12.5)
    expect(valueOf(read("١٬٢٥٠٫٥"))).toBe(1250.5)
  }
})
test("a whole number keeps all its digits", () => {
  expect(intoSmallest(1234567890123, piece)).toBe(1234567890123)
  expect(packed(1234567890123, [piece])).toEqual([{ unit: piece, many: 1234567890123 }])
})
test("a pasted number that begins with a zero is no thousand, and a minus is kept", () => {
  const { read, valueOf } = numbersOf("tr")
  expect(valueOf(read("0.500"))).toBe(0.5)
  expect(valueOf(read("1234.567"))).toBe(1234.567)
  expect(valueOf(read("-1.250,5"))).toBe(-1250.5)
  expect(valueOf(read("1.250,5-"))).toBe(-1250.5)
})
