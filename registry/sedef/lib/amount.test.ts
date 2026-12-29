import { expect, test } from "vitest"
import { amountInWords, amountsOf } from "./amount"

test("an amount is written with the marks of its language while it is typed", () => {
  const [en, tr] = [amountsOf("en", "EUR"), amountsOf("tr", "TRY")]
  expect(en.shape("1234567.891")).toBe("1,234,567.89")
  expect(tr.shape("1234567,891")).toBe("1.234.567,89")
  expect(en.shape("0012")).toBe("12")
  expect(en.shape("12.")).toBe("12.")
  expect(en.valueOf("12.")).toBe(12)
  expect(tr.valueOf("1.234,5")).toBe(1234.5)
  expect(en.valueOf("")).toBeNull()
  expect(tr.textOf(1234.5)).toBe("1.234,50")
  expect(amountsOf("hi", "INR").shape("1234567")).toBe("12,34,567")
  // Yen has nothing behind the point.
  expect(amountsOf("en", "JPY").shape("1200.50")).toBe("1,200")
})
test("whatever is pasted is read right, in any language", () => {
  for (const text of ["12.500,50", "12,500.50", "€ 12 500,50", "12500.5", "١٢٥٠٠٫٥".replace("٫", ".")]) {
    const { read, valueOf } = amountsOf("en", "EUR")
    expect(valueOf(read(text)), text).toBe(12500.5)
  }
  const { read, valueOf } = amountsOf("tr", "TRY")
  expect(valueOf(read("12.500"))).toBe(12500)
  expect(valueOf(read("12,500"))).toBe(12500)
})
test("a sign and a name come from the language", () => {
  expect(amountsOf("en", "TRY").sign).toBe("₺")
  expect(amountsOf("tr", "EUR").name).toBe("Euro")
})
test("an amount in words", () => {
  expect(amountInWords(12400, "EUR", "en")).toBe("Twelve thousand four hundred euros")
  expect(amountInWords(1, "EUR", "en")).toBe("One euro")
  expect(amountInWords(1205.5, "USD", "en")).toBe("One thousand two hundred and five US dollars and fifty cents")
  expect(amountInWords(12400, "TRY", "tr")).toBe("On iki bin dört yüz Türk lirası")
  expect(amountInWords(1101.05, "TRY", "tr")).toBe("Bin yüz bir Türk lirası beş kuruş")
  expect(amountInWords(1000000, "EUR", "tr")).toBe("Bir milyon euro")
  expect(amountInWords(12400, "EUR", "de")).toMatch(/12\.400,00\sEuro/)
})

test("with three digits behind the point, one mark is read as the language writes it", () => {
  const paste = (text: string, locale: string, currency: string) => {
    const { read, valueOf } = amountsOf(locale, currency)
    return valueOf(read(text))
  }
  expect(paste("1.250", "en", "KWD")).toBe(1.25)
  expect(paste("1,250", "en", "KWD")).toBe(1250)
  expect(paste("1.250", "tr", "BHD")).toBe(1250)
  expect(paste("1,250", "tr", "BHD")).toBe(1.25)
  // Where both marks stand, the last one is the point in every language.
  for (const locale of ["en", "tr", "ar"]) {
    expect(paste("1.250,500", locale, "KWD")).toBe(1250.5)
    expect(paste("KD 1,250.500", locale, "KWD")).toBe(1250.5)
    expect(paste("1,250,500", locale, "KWD")).toBe(1250500)
    expect(paste("0.500", locale, "KWD")).toBe(0.5)
    expect(paste("1250.500", locale, "KWD")).toBe(1250.5)
  }
  // Two digits stay as they were: three behind a single mark are thousands.
  expect(paste("1.250", "en", "EUR")).toBe(1250)
  expect(paste("1,234.567", "en", "EUR")).toBe(1234.56)
  // Cents of a currency that has none fall away, and make no larger amount.
  expect(paste("1,200.50", "en", "JPY")).toBe(1200)
  expect(paste("١٬٢٥٠٫٥٠٠", "ar", "KWD")).toBe(1250.5)
})
test("an amount below zero, only where it is allowed", () => {
  const [en, tr] = [amountsOf("en", "EUR", { negative: true }), amountsOf("tr", "TRY", { negative: true })]
  expect(en.shape("-1234.5")).toBe("-1,234.5")
  expect(en.shape("-")).toBe("-")
  expect(en.valueOf("-")).toBeNull()
  expect(en.valueOf("-1,234.5")).toBe(-1234.5)
  expect(Object.is(en.valueOf("-0"), 0)).toBe(true)
  // A minus that is typed behind the amount goes in front, and a second one takes it away.
  expect(en.shape("1250-")).toBe("-1,250")
  expect(en.shape("-1250-")).toBe("1,250")
  expect(tr.textOf(-1250)).toBe("-1.250")
  expect(tr.textOf(-1250.5)).toBe("-1.250,50")
  for (const text of [
    "(1.250,00)",
    "-1.250,00",
    "1.250,00-",
    "1.250,00 -",
    "€(1,250.00)",
    "(€ 1.250,00)",
    "−€1,250.00",
    "- 1.250 TL",
  ])
    expect(tr.valueOf(tr.read(text)), text).toBe(-1250)
  // This dash stands for the cents.
  for (const text of ["1.250,-", "1.250,–", "1.250,00", "(incl.) 1.250,00"])
    expect(tr.valueOf(tr.read(text)), text).toBe(1250)
  const plain = amountsOf("tr", "TRY")
  expect(plain.valueOf(plain.read("(1.250,00)"))).toBe(1250)
  expect(plain.shape("-1250")).toBe("1.250")
  // In Swedish the minus is a sign of its own.
  const sv = amountsOf("sv", "SEK", { negative: true })
  expect(sv.valueOf(sv.shape("-1250"))).toBe(-1250)
})
test("an amount below zero in words, and the small parts by their name", () => {
  expect(amountInWords(-1250, "EUR", "en")).toBe("Minus one thousand two hundred and fifty euros")
  expect(amountInWords(-1250.5, "TRY", "tr")).toBe("Eksi bin iki yüz elli Türk lirası elli kuruş")
  expect(amountInWords(2.01, "EUR", "en")).toBe("Two euros and one cent")
  expect(amountInWords(1.25, "KWD", "en")).toBe("One Kuwaiti dinar and two hundred and fifty fils")
  expect(amountInWords(1.25, "KWD", "tr")).toBe("Bir Kuveyt dinarı iki yüz elli fils")
})
test.each([
  // One and two are said by the noun. It stands in the singular and in the dual.
  [1, "KWD", "دينار كويتي واحد"],
  [2, "KWD", "ديناران كويتيان"],
  [1, "TRY", "ليرة تركية واحدة"],
  [2, "TRY", "ليرتان تركيتان"],
  // From three to ten the number has the other gender, and the noun is many.
  [3, "KWD", "ثلاثة دنانير كويتية"],
  [8, "TRY", "ثماني ليرات تركية"],
  [10, "AED", "عشرة دراهم إماراتية"],
  [10, "TRY", "عشر ليرات تركية"],
  // From 11 to 99 the noun is one, in the accusative.
  [11, "SAR", "أحد عشر ريالًا سعوديًا"],
  [11, "TRY", "إحدى عشرة ليرة تركية"],
  [12, "TRY", "اثنتا عشرة ليرة تركية"],
  [13, "USD", "ثلاثة عشر دولارًا أمريكيًا"],
  [18, "TRY", "ثماني عشرة ليرة تركية"],
  [21, "TRY", "إحدى وعشرون ليرة تركية"],
  [25, "KWD", "خمسة وعشرون دينارًا كويتيًا"],
  [28, "TRY", "ثمانٍ وعشرون ليرة تركية"],
  // Round hundreds and thousands hold on to the noun, and the dual loses its end for it.
  [100, "KWD", "مئة دينار كويتي"],
  [200, "KWD", "مئتا دينار كويتي"],
  [2000, "KWD", "ألفا دينار كويتي"],
  [3000, "EGP", "ثلاثة آلاف جنيه مصري"],
  [11000, "KWD", "أحد عشر ألف دينار كويتي"],
  [2000000, "KWD", "مليونا دينار كويتي"],
  // Where something follows, they do not.
  [101, "KWD", "مئة ودينار كويتي واحد"],
  [102, "KWD", "مئة وديناران كويتيان"],
  [203, "KWD", "مئتان وثلاثة دنانير كويتية"],
  [2100, "KWD", "ألفان ومئة دينار كويتي"],
  [12400, "KWD", "اثنا عشر ألفًا وأربعمئة دينار كويتي"],
  [1300025, "KWD", "مليون وثلاثمئة ألف وخمسة وعشرون دينارًا كويتيًا"],
  // The small parts follow the same rules.
  [1.25, "KWD", "دينار كويتي واحد ومئتان وخمسون فلسًا"],
  [5.05, "SAR", "خمسة ريالات سعودية وخمس هللات"],
  [0.5, "USD", "خمسون سنتًا"],
  [0, "KWD", "صفر دينار كويتي"],
  [-15, "KWD", "سالب خمسة عشر دينارًا كويتيًا"],
  [12, "EUR", "اثنا عشر يورو"],
  // A hundred thousand and one thousand. Said shorter, it would also be 1,100.
  [101000, "KWD", "مئة ألف وألف دينار كويتي"],
  [102500, "KWD", "مئة ألف وألفان وخمسمئة دينار كويتي"],
  [200000, "KWD", "مئتا ألف دينار كويتي"],
] as const)("%d %s in Arabic words", (value, currency, words) => {
  expect(amountInWords(value, currency, "ar")).toBe(words)
})
test("a currency whose Arabic forms are not known gets its number", () => {
  expect(amountInWords(12400, "SEK", "ar")).toMatch(/كرونة سويدية/)
})
test("the Arabic mark before the cents is never a mark between thousands", () => {
  for (const [locale, currency] of [
    ["tr", "TRY"],
    ["en", "EUR"],
    ["tr", "KWD"],
  ] as const) {
    const { read, valueOf } = amountsOf(locale, currency)
    expect(valueOf(read("١٢٫٥٠٠")), `${locale} ${currency}`).toBe(12.5)
    expect(valueOf(read("١٬٢٥٠٫٥٠٠"))).toBe(1250.5)
  }
})
test("a long pasted text is read at once", () => {
  const { read } = amountsOf("en", "EUR", { negative: true })
  const start = performance.now()
  for (const text of ["(", ".", "1", "-", "1-", " ", "a"])
    for (const before of ["", "("]) read(`${before}${text.repeat(50_000)}x1x`)
  expect(performance.now() - start).toBeLessThan(500)
})
