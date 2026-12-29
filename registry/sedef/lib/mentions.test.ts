import { expect, test } from "vitest"
import { beginsWith, callsIn, carryCalls, mentionedIn, splitCalls, splitMentions, whoIsMeant } from "./mentions"

const names = ["Ada", "Ada Lovelace", "Çeviri", "İpek", "سارة"]

test("a text is cut where a name is called, and the longest name wins", () => {
  expect(splitMentions("Ask @Ada Lovelace, then @ada.", names)).toEqual([
    { text: "Ask " },
    { text: "Ada Lovelace", name: "Ada Lovelace" },
    { text: ", then " },
    { text: "ada", name: "Ada" },
    { text: "." },
  ])
  expect(splitMentions("", names)).toEqual([{ text: "" }])
  expect(splitMentions("@Ada", [])).toEqual([{ text: "@Ada" }])
})
test("mail addresses and longer words are no calls", () => {
  expect(mentionedIn("me@Ada.org and @Adana", names)).toEqual([])
})
test("each name counts once, in any script", () => {
  expect(mentionedIn("@سارة @Çeviri @Çeviri @İpek", names)).toEqual(["سارة", "Çeviri", "İpek"])
})
test("a name is found without its marks, and by any of its words", () => {
  expect(beginsWith("Çeviri", "ce")).toBe(true)
  expect(beginsWith("İpek", "ip")).toBe(true)
  expect(beginsWith("Işık", "IS")).toBe(true)
  expect(beginsWith("Ada Lovelace", "love")).toBe(true)
  expect(beginsWith("Ada Lovelace", "ada l")).toBe(true)
  expect(beginsWith("Ada", "da")).toBe(false)
})
test("signs in a name are only letters", () =>
  expect(mentionedIn("@R.D. (team)", ["R.D. (team)"])).toEqual(["R.D. (team)"]))

const people = [
  { id: "a1", name: "Ada" },
  { id: "a2", name: "Ada" },
  { id: "l", name: "Ada Lovelace" },
  { id: "i", name: "İpek" },
]
const called = (text: string, ids?: string[]) =>
  splitCalls(text, people, whoIsMeant(people, ids)).flatMap(({ person }) => person?.id ?? [])
test("an @ in code, in a link or in an address calls nobody", () => {
  for (const text of [
    "`@Ada`",
    "``a ` @Ada``",
    "```\nping @Ada\n```",
    "```\nstill open @Ada",
    "[@Ada](https://sedef.example/ada)",
    "https://example.com/@Ada",
    "example.com/@Ada",
    "www.example.com/@Ada",
    "me@Ada.org",
    "@ada.example",
    "@ada/tools",
    "@Adana",
  ])
    expect(called(text), text).toEqual([])
  expect(called("(@Ada), @İpek'e sor. @Ada Lovelace?")).toEqual(["a1", "i", "l"])
})
test("people with the same name are told apart by their ids", () => {
  expect(called("@Ada and @Ada", ["a2", "a1"])).toEqual(["a2", "a1"])
  expect(called("@Ada and @İpek and @Ada", ["i", "a2"])).toEqual(["a2", "i", "a2"])
  // The one who was called is gone. The other one does not take their place.
  expect(called("@Ada", ["gone"])).toEqual([])
  expect(splitCalls("@Ada", people, whoIsMeant(people, []))).toEqual([{ text: "@Ada" }])
})
test("whoever was called stays the same while the text around changes", () => {
  const before = { text: "Ask @Ada or @Ada.", ids: ["a2", "a1"] }
  expect(carryCalls(before, "Please ask @Ada or @Ada.", people)).toEqual(["a2", "a1"])
  expect(carryCalls(before, "Ask @Ada now or @Ada.", people)).toEqual(["a2", "a1"])
  expect(carryCalls(before, "Ask  or @Ada.", people)).toEqual(["a1"])
  expect(carryCalls(before, "Ask @Ada or @Ada. @İpek", people)).toEqual(["a2", "a1", "i"])
  expect(callsIn("@Ada", [])).toEqual([])
})
test("a long text without spaces, or full of signs, does not take long", () => {
  const start = performance.now()
  for (const one of ["a", "a.", "[", "[](", "[a](b", "`a``b", "@Ada https://a.b "])
    callsIn(`${one.repeat(50_000 / one.length)} @Ada`, people)
  expect(performance.now() - start).toBeLessThan(1500)
})
