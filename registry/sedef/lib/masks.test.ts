import { expect, test } from "vitest"
import { digitsMask, ibanMask, layInto, turkishIdentityMask, turkishMobileMask } from "./masks"

const iban = ibanMask("TR")
test("an IBAN is understood in any form, and is as long as its country says", () => {
  for (const text of ["DE89 3704 0044 0532 0130 00", "de89-3704-0044-0532-0130-00", "IBAN: DE89370400440532013000"])
    expect(iban.clean(text)).toBe("DE89370400440532013000")
  expect(iban.clean("DE893704004405320130001234")).toHaveLength(22)
  // Without a country there is nothing to count.
  expect(iban.clean("12 34")).toBe("")
  expect(iban.shape("")).toBe("TR00 0000 0000 0000 0000 0000 00")
  expect(iban.shape("NL")).toBe("NL00 0000 0000 0000 00")
  expect(iban.country!("NL91")).toBe("NL")
  expect(iban.country!("ZZ91")).toBeUndefined()
})
test("the check digits find one wrong digit and two that were swapped", () => {
  expect(iban.check!("DE89370400440532013000")).toBe(true)
  expect(iban.check!("TR330006100519786457841326")).toBe(true)
  expect(iban.check!("DE89370400440532013001")).toBe(false)
  expect(iban.check!("DE89370400440532010300")).toBe(false)
})
test("a mobile number loses what stands before it", () => {
  for (const text of ["+90 532 123 45 67", "0532 123 45 67", "00905321234567", "٥٣٢١٢٣٤٥٦٧"])
    expect(turkishMobileMask.clean(text)).toBe("5321234567")
  expect(turkishMobileMask.check!("2121234567")).toBe(false)
})
test("an identity number is checked by its last two digits", () => {
  expect(turkishIdentityMask.check!("10000000146")).toBe(true)
  expect(turkishIdentityMask.check!("10000000145")).toBe(false)
  expect(turkishIdentityMask.check!("01000000146")).toBe(false)
})
test("a value lies in its shape as far as it goes", () => {
  expect(layInto("5321", "000 000 00 00")).toBe("532 1")
  expect(layInto("532", "000 000 00 00")).toBe("532")
  expect(layInto("1227", digitsMask("00/0000").shape())).toBe("12/27")
})
