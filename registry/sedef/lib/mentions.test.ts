import { expect, test } from "vitest"
import { beginsWith, mentionedIn, splitMentions } from "./mentions"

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
