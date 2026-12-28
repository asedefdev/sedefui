import { expect, test } from "vitest"
import { findHits, readLenses, type SearchLens } from "./find"

const lenses: SearchLens[] = [
  { id: "stock", kind: "agent", words: ["stok ajanı"] },
  { id: "price", kind: "agent", words: ["fiyat ajanı"] },
  { id: "today", kind: "day", words: ["bugün"] },
  { id: "yesterday", kind: "day", words: ["dün", "dünkü"] },
]
const hits = [
  { title: "Siparişler" },
  { title: "Müşteriler", quiet: true },
  { title: "Istanbul", words: "şehir" },
  { title: "Deneme", matched: true },
  { title: "Streç filmin fiyatını artırdı", lenses: ["price", "today"] },
  { title: "Koli bandında indirimi bitirdi", lenses: ["price", "yesterday"] },
  { title: "Kaya’nın listesini eşleştirdi", lenses: ["stock", "today"] },
]
const titles = (text: string) =>
  findHits(text, hits, lenses)
    .found.map(({ title }) => title)
    .filter((title) => title !== "Deneme")
const read = (text: string) => readLenses(text, lenses).marks.map(({ from, to, id }) => [id, text.slice(from, to)])

test("reads what narrows the search, with its ending, however it is typed", () => {
  expect(read("fiyat ajanının dün yaptıkları")).toEqual([
    ["price", "fiyat ajanının"],
    ["yesterday", "dün"],
  ])
  expect(read("FİYAT AJANI BUGÜN")).toEqual([
    ["price", "FİYAT AJANI"],
    ["today", "BUGÜN"],
  ])
  expect(read("stok ajani’na bugunku isler")).toEqual([
    ["stock", "stok ajani’na"],
    ["today", "bugunku"],
  ])
  expect(readLenses("dün fiyat ajanı indirim", lenses).rest).toBe("indirim")
})
test("a longer word that only begins like a short one is not that one", () => {
  expect(read("dünya")).toEqual([])
  expect(read("dünkü")).toEqual([["yesterday", "dünkü"]])
  expect(read("öbürdün")).toEqual([])
})
test("marks stand right when a letter folds into several", () => {
  expect(read("ŒÉ İ dün")).toEqual([["yesterday", "dün"]])
  expect(read("é dün")).toEqual([["yesterday", "dün"]])
})
test("lenses of one kind add up, those of different kinds narrow", () => {
  expect(titles("fiyat ajanı dün")).toEqual(["Koli bandında indirimi bitirdi"])
  expect(titles("bugün")).toEqual(["Streç filmin fiyatını artırdı", "Kaya’nın listesini eşleştirdi"])
  expect(titles("fiyat ajanı stok ajanı bugün")).toEqual([
    "Streç filmin fiyatını artırdı",
    "Kaya’nın listesini eşleştirdi",
  ])
})
test("beside a lens, words that find nothing are a way of speaking", () => {
  expect(titles("fiyat ajanı dün ne yaptı")).toEqual(["Koli bandında indirimi bitirdi"])
  expect(titles("bugün streç")).toEqual(["Streç filmin fiyatını artırdı"])
  expect(titles("ne yaptı")).toEqual([])
})
test("every word counts, by its beginning, in any part of a hit", () => {
  expect(titles("sip")).toEqual(["Siparişler"])
  expect(titles("istanbul sehir")).toEqual(["Istanbul"])
  expect(titles("istanbul koli")).toEqual([])
})
test("nothing typed shows what is not quiet, and what a server found is always there", () => {
  expect(titles("")).not.toContain("Müşteriler")
  expect(titles("müşteri")).toEqual(["Müşteriler"])
  expect(findHits("xyz", hits, lenses).found.map(({ title }) => title)).toEqual(["Deneme"])
})
