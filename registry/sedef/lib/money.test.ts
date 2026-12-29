import { expect, test } from "vitest"
import { randomFrom } from "@/registry/test/random"
import { amountsOf } from "./amount"
import { moneyOf, readNumber, times } from "./money"
import { numbersOf } from "./units"

test("amounts are read whatever the language and however they are written", () => {
  const [en, tr, kw, jp] = [
    moneyOf("en-GB", "EUR"),
    moneyOf("tr-TR", "TRY"),
    moneyOf("ar-KW", "KWD"),
    moneyOf("ja", "JPY"),
  ]
  for (const text of ["1,250.50", "1.250,50", "€ 1 250.5", "1250,5", "١٢٥٠٫٥"]) expect(en.read(text), text).toBe(125050)
  expect(en.read("1,250")).toBe(125000)
  expect(tr.read("1.250")).toBe(125000)
  expect(tr.read("1.25")).toBe(125)
  expect(tr.read("0.250")).toBe(25)
  expect(en.read("1.250.000")).toBe(125000000)
  expect(en.read("12.")).toBe(1200)
  expect(en.read("(40)")).toBe(-4000)
  expect(en.read("-€40")).toBe(-4000)
  expect(en.read("none")).toBeNull()
  expect(kw.read("1.250")).toBe(1250)
  expect(jp.read("1,250")).toBe(1250)
})
test("half a cent goes away from zero, and is not lost to the way computers count", () => {
  const { read } = moneyOf("en", "EUR")
  expect(read("1.0050")).toBe(101)
  expect(read("-1.0050")).toBe(-101)
  expect(times(8500, 2.5)).toBe(21250)
  expect(times(333, 0.5)).toBe(167)
  expect(times(-333, 0.5)).toBe(-167)
  expect(times(9_000_000_000_000, 1.1)).toBe(9_900_000_000_000)
})
test("amounts are written with as many digits as the currency has", () => {
  expect(moneyOf("en-GB", "EUR").say(125050)).toBe("€1,250.50")
  expect(moneyOf("en-GB", "EUR").say(-125050)).toBe("−€1,250.50")
  expect(moneyOf("en-GB", "EUR").change(4000)).toBe("+€40.00")
  expect(moneyOf("tr-TR", "TRY").say(125050)).toBe("₺1.250,50")
  expect(moneyOf("ja", "JPY").say(1250)).toMatch(/1,250$/)
  expect(moneyOf("en", "KWD").write(1250)).toBe("1.250")
  expect(moneyOf("ar-EG", "EUR").write(125050)).toBe("١٬٢٥٠٫٥٠")
  expect(moneyOf("en-GB", "EUR").round(125050)).toBe("€1,251")
})
test("other numbers are read as well", () => {
  expect(readNumber("2,5", "tr")).toBe(2.5)
  expect(readNumber("2,5", "en")).toBe(2.5)
  expect(readNumber("%20", "tr")).toBe(20)
  expect(readNumber("", "en")).toBeNull()
})
test("a minus is read wherever a program puts it, and never from words", () => {
  const { read } = moneyOf("tr-TR", "EUR")
  for (const text of ["1.250,00-", "1.250,00 -", "–1.250,00", "1.250,00−", "-EUR 1.250", "EUR-1.250", "(EUR 1.250)"])
    expect(read(text), text).toBe(-125000)
  for (const text of ["1.250,-", "1.250,–", "(net) 1.250", "e-ticket 1.250"]) expect(read(text), text).toBe(125000)
})
test("the Arabic mark before the cents is never a mark between thousands", () => {
  expect(moneyOf("tr-TR", "EUR").read("١٢٫٥٠٠")).toBe(1250)
  expect(moneyOf("tr-TR", "KWD").read("١٢٫٥٠٠")).toBe(12500)
  expect(readNumber("١٬٢٥٠٫٥٠٠", "tr")).toBe(1250.5)
  expect(readNumber("١٢٫", "tr")).toBe(12)
})
test("a number that no computer can count exactly is none", () => {
  expect(readNumber("9".repeat(400), "en")).toBeNull()
  expect(moneyOf("en", "EUR").read("9".repeat(20))).toBeNull()
})
test("a long pasted text is read at once", () => {
  const start = performance.now()
  for (const text of ["(", ".", "1", "-", "1-", " ", "a"]) readNumber(`${text.repeat(50_000)}x1x`, "en")
  expect(performance.now() - start).toBeLessThan(500)
})
test("what is written is read back to the cent, in any language", () => {
  const random = randomFrom(1)
  for (const [locale, currency] of [
    ["en", "EUR"],
    ["tr", "TRY"],
    ["de-CH", "CHF"],
    ["fr", "EUR"],
    ["sv", "SEK"],
    ["hi", "INR"],
    ["ar-EG", "EGP"],
    ["ar-KW", "KWD"],
    ["tr", "KWD"],
    ["ja", "JPY"],
  ] as const) {
    const { read, say, write } = moneyOf(locale, currency)
    for (let turn = 0; turn < 60; turn++) {
      const amount = random.pick([1, -1]) * random.whole(1, 10 ** random.whole(1, 12))
      expect(read(write(amount)), `${locale} ${currency}`).toBe(amount)
      expect(read(say(amount)), `${locale} ${currency}`).toBe(amount)
    }
  }
})
test("a product is what it would be with whole numbers alone", () => {
  const random = randomFrom(2)
  for (let turn = 0; turn < 2000; turn++) {
    const [amount, many] = [random.whole(0, 1e9), random.whole(0, 5e6)]
    const exact = Number((BigInt(amount) * BigInt(many) * 2n + 10_000n) / 20_000n)
    expect(times(amount, many / 1e4)).toBe(exact)
    expect(times(-amount, many / 1e4) + exact).toBe(0)
  }
})
test("the same text is the same amount in every field", () => {
  const random = randomFrom(12)
  for (const [locale, currency] of [
    ["en", "EUR"],
    ["tr", "TRY"],
    ["en", "KWD"],
    ["tr", "BHD"],
    ["ar-EG", "EGP"],
    ["de-CH", "CHF"],
    ["ja", "JPY"],
  ] as const) {
    const [money, amounts, numbers] = [
      moneyOf(locale, currency),
      amountsOf(locale, currency, { negative: true }),
      numbersOf(locale),
    ]
    for (let turn = 0; turn < 500; turn++) {
      const text =
        random.pick(["", "", "-", "(", "€", "EUR-", "EUR ", "Fr. ", "S/. ", "e-mail ", "− "]) +
        random
          .list(1, 4, () => String(random.whole(0, 999)).padStart(random.whole(1, 3), "0"))
          .join(random.pick([",", ".", " ", "'", "٫", "٬"])) +
        random.pick(["", "", random.pick([".", ","]) + random.whole(0, 9).toString().repeat(money.digits)]) +
        random.pick(["", "", "-", ")", ",-", " EUR", "- kr", " - rent", ".-", " x 2"])
      const [one, other] = [money.read(text), amounts.valueOf(amounts.read(text))]
      // A field cuts what is smaller than a cent while it is typed, and a table rounds it.
      const isLarge = Math.abs(readNumber(text, locale) ?? 0) >= 1e10
      const isNear =
        isLarge || one === other || (one !== null && other !== null && Math.abs(one - other * money.size) < 1.01)
      expect(isNear, `${locale} ${currency} "${text}": ${one} and ${other}`).toBe(true)
      if (!isLarge)
        expect(numbers.valueOf(numbers.read(text)) ?? 0, `${locale} "${text}"`).toBeCloseTo(
          readNumber(text, locale) ?? 0,
          5,
        )
    }
  }
})
test("one mark before three digits stands before the cents only where so many can", () => {
  const read = (text: string, locale: string, currency: string) => {
    const [money, amounts] = [moneyOf(locale, currency), amountsOf(locale, currency)]
    const amount = money.read(text)! / money.size
    expect(amounts.valueOf(amounts.read(text)), `${text} ${locale} ${currency}`).toBe(amount)
    return amount
  }
  expect(read("1.250", "en", "EUR")).toBe(1250)
  expect(read("1,250", "tr", "TRY")).toBe(1250)
  expect(read("1.250", "en", "KWD")).toBe(1.25)
  expect(read("1,250", "en", "KWD")).toBe(1250)
  expect(read("0.250", "en", "EUR")).toBe(0.25)
  expect(read("€.50", "en", "EUR")).toBe(0.5)
  // Whatever is no money can have three digits behind its point.
  expect(readNumber("1.250", "en")).toBe(1.25)
})
test("the point of a word is none of the number, and two numbers are none", () => {
  const { read } = moneyOf("de-CH", "CHF")
  const amounts = amountsOf("de-CH", "CHF")
  for (const text of ["Fr. 1'250.50", "Rs. 1,250.50", "TL. 1.250,50", "S/. 1250.50", "1.250,50 kr."]) {
    expect(read(text), text).toBe(125050)
    expect(amounts.valueOf(amounts.read(text)), text).toBe(1250.5)
  }
  for (const text of ["2 x 1.250", "1000-1250", "12 EUR 50", "12\t50", "Invoice 4711: 1,250.00"]) {
    expect(read(text), text).toBeNull()
    expect(amounts.read(text), text).toBe("")
  }
})
test("a dash that parts two things is no minus", () => {
  const { read } = moneyOf("tr-TR", "TRY")
  expect(read("1.250,00 - Kira")).toBe(125000)
  for (const text of ["1.250,00- kr", "1.250,00-TL", "1.250,00 - EUR", "1.250,00-", "e-fatura -1.250"])
    expect(read(text), text).toBe(-125000)
})
