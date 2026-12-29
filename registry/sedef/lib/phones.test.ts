import { expect, test } from "vitest"
import { codeOf, isWhole, lengthsOf, phoneCountries, phoneShape, phoneText, phoneValue, readPhone } from "./phones"

const written = (text: string, home = "TR") => {
  const number = readPhone(text, home)
  return `${number.country} ${phoneText(number)}`
}

test.each([
  ["0532 123 45 67", "TR 532 123 45 67"],
  ["5321234567", "TR 532 123 45 67"],
  ["90 532 123 45 67", "TR 532 123 45 67"],
  ["٠٥٣٢ ١٢٣ ٤٥ ٦٧", "TR 532 123 45 67"],
  ["+49 (0)30 1234567", "DE 30 1234567"],
  ["0049 (0) 170 1234567", "DE 170 1234567"],
  ["\u202a+49 621 1234567\u202c", "DE 621 1234567"],
  ["tel:+33612345678;ext=12", "FR 6 12 34 56 78"],
  ["+44 20 7946 0958 ext. 12", "GB 20 7946 0958"],
  ["+44 07700 900123", "GB 7700 900123"],
  ["+39 06 1234 5678", "IT 06 1234 5678"],
  ["+31 6 12345678", "NL 6 12345678"],
  ["+36 06 30 123 4567", "HU 30 123 4567"],
  ["+1 (212) 555-0142", "US 212-555-0142"],
  ["+1 416 555 0142", "CA 416-555-0142"],
  ["+1 876 555 0142", "JM 8765550142"],
  ["+7 912 345 67 89", "RU 912 345-67-89"],
  ["+7 701 234 56 78", "KZ 701 234 56 78"],
  ["+351 912 345 678", "PT 912 345 678"],
  ["Mobile: +971 50 123 4567", "AE 50 123 4567"],
])("%s is read as %s", (text, result) => {
  expect(written(text)).toBe(result)
})

test("a number inside Russia loses its 8, and one that begins with 8 keeps it", () => {
  expect(written("8 912 345-67-89", "RU")).toBe("RU 912 345-67-89")
  expect(written("800 555 35 35", "RU")).toBe("RU 800 555-35-35")
})

test("a number from a country whose way is not known stays as it was typed", () => {
  expect(written("+254 712 345678")).toBe("KE 712345678")
  expect(phoneShape(readPhone("+254712345678", "TR"))).toBe("")
})

test("a code that is not complete has no country yet", () => {
  expect(readPhone("+4", "TR")).toEqual({ national: "4" })
  expect(readPhone("+49", "TR")).toEqual({ country: "DE", national: "" })
  expect(phoneValue(readPhone("+49", "TR"))).toBe("")
})

test("what is kept can be read again, wherever home is", () => {
  for (const text of ["0532 123 45 67", "+49 30 1234567", "+39 06 12345678", "+1 416 555 0142", "+254 712345678"]) {
    const value = phoneValue(readPhone(text, "TR"))
    expect(phoneValue(readPhone(value, "JP"))).toBe(value)
  }
})

test("of the countries that share a code, the chosen one counts until the number says more", () => {
  expect(readPhone("+1 4", "CA").country).toBe("CA")
  expect(readPhone("+1 212", "CA").country).toBe("US")
  expect(readPhone("+7", "KZ").country).toBe("KZ")
})

test("knows when a number is complete", () => {
  expect(isWhole(readPhone("0532 123 45 67", "TR"))).toBe(true)
  expect(isWhole(readPhone("0532 123 45 6", "TR"))).toBe(false)
  expect(isWhole(readPhone("0532 123 45 678", "TR"))).toBe(false)
  expect(lengthsOf("DE")).toEqual({ least: 6, most: 11 })
})

test("every shape has room for the longest number of its country, or lets the rest follow", () => {
  for (const country of phoneCountries) {
    const { most } = lengthsOf(country) ?? { most: 9 }
    const digits = "2".repeat(most)
    const text = phoneText({ country, national: digits })
    expect(text.replace(/\D/g, "")).toBe(digits)
    expect(codeOf(country)).toMatch(/^[1-9]\d{0,2}$/)
  }
  expect(new Set(phoneCountries).size).toBe(phoneCountries.length)
})
