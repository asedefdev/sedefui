import { expect, test } from "vitest"
import { alignmentPlaces, errorWordsFor, formatBits, penaltyOf, qrCode, qrPath, roomOf, versionBits } from "./qr"

/** "https://sedefui.dev" at level M, as another program draws it. */
const known = [
  "1111111010101110001111111",
  "1000001010111100001000001",
  "1011101011011111001011101",
  "1011101001111100101011101",
  "1011101010001000101011101",
  "1000001001011110101000001",
  "1111111010101010101111111",
  "0000000000101111100000000",
  "1001111110110100110010111",
  "1110010001100111100111110",
  "1100101011001101101101001",
  "1000110011100100101001111",
  "1111101000101100101000001",
  "1010010000100111100010010",
  "1101001111111101011011111",
  "1011000011110000001101101",
  "1000111000100011111110110",
  "0000000010111111100010110",
  "1111111011110000101010001",
  "1000001010101011100010010",
  "1011101010001111111110001",
  "1011101011000010011000011",
  "1011101001101010010011111",
  "1000001000100010001110111",
  "1111111011000110101001001",
]
const rowsOf = (modules: boolean[][]) => modules.map((row) => row.map(Number).join(""))
const hex = (text: string) => text.split(" ").map((one) => parseInt(one, 16))

test("the words for errors are those of the example in the standard", () => {
  // ISO/IEC 18004, annex I: the text 01234567 as version 1-M.
  const data = hex("10 20 0C 56 61 80 EC 11 EC 11 EC 11 EC 11 EC 11")
  expect(errorWordsFor(data, 10)).toEqual(hex("A5 24 D4 C1 ED 36 C7 87 2C 55"))
})

test("the bits for format and version are those of the tables in the standard", () => {
  expect(formatBits("M", 5).toString(2).padStart(15, "0")).toBe("100000011001110")
  expect(formatBits("L", 0).toString(2)).toBe("111011111000100")
  expect(formatBits("H", 7).toString(2).padStart(15, "0")).toBe("000100000111011")
  expect(versionBits(7).toString(2).padStart(18, "0")).toBe("000111110010010100")
  expect(versionBits(40).toString(2)).toBe("101000110001101001")
})

test("every version has the room and the squares of the tables in the standard", () => {
  expect([1, 7, 10, 25, 40].map((version) => roomOf(version, "M"))).toEqual([14, 122, 213, 997, 2331])
  expect((["L", "M", "Q", "H"] as const).map((level) => roomOf(40, level))).toEqual([2953, 2331, 1663, 1273])
  expect(alignmentPlaces(1)).toEqual([])
  expect(alignmentPlaces(2)).toEqual([6, 18])
  expect(alignmentPlaces(14)).toEqual([6, 26, 46, 66])
  expect(alignmentPlaces(32)).toEqual([6, 34, 60, 86, 112, 138])
  expect(alignmentPlaces(40)).toEqual([6, 30, 58, 86, 114, 142, 170])
})

test("a link becomes the same code as elsewhere, with the same mask", () => {
  const code = qrCode("https://sedefui.dev")!
  expect(code).toMatchObject({ version: 2, level: "M", mask: 6 })
  expect(rowsOf(code.modules)).toEqual(known)
})

test("the mask that is taken has the least against it", () => {
  const text = "https://portal.nordlicht.example/sign/8f2c1e74"
  const chosen = penaltyOf(qrCode(text)!.modules)
  for (let mask = 0; mask < 8; mask++)
    expect(penaltyOf(qrCode(text, "M", mask)!.modules)).toBeGreaterThanOrEqual(chosen)
})

test("it takes the smallest version, counts letters as bytes, and says when there is no room", () => {
  expect(qrCode("a".repeat(14))!.version).toBe(1)
  expect(qrCode("a".repeat(15))!.version).toBe(2)
  expect(qrCode("ş".repeat(8))!.version).toBe(2)
  expect(qrCode("")!.version).toBe(1)
  expect(qrCode("a".repeat(2331))!.modules).toHaveLength(177)
  expect(qrCode("a".repeat(2332))).toBeUndefined()
})

test("a module is round only where it stands free", () => {
  expect(qrPath([[true]], 0)).toBe("M0 0H1V1H0V0Z")
  expect(qrPath([[true]]).match(/a/g)).toHaveLength(4)
  expect(qrPath([[true, true]]).match(/M/g)).toHaveLength(1)
  expect(qrPath([[true], [true]]).match(/a/g)).toHaveLength(4)
})
