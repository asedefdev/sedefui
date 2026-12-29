import { expect, test } from "vitest"
import { filled, piecesOf, toBlanks, wordsOf } from "./blanks"

test("a sentence is cut at its blanks, and other braces stay words", () => {
  expect(piecesOf("{ay} için {tedarikçi} ve {başka}", ["ay", "tedarikçi"])).toEqual([
    { id: "ay" },
    " için ",
    { id: "tedarikçi" },
    " ve ",
    "{başka}",
  ])
})
test("what is filled in is not read as a blank", () => {
  expect(filled("{a} ve {b}", { a: " {b} ", b: "$& son" }, ["a", "b"])).toBe("{b} ve $& son")
  expect(filled("{a}?", {}, ["a"])).toBe("?")
})
test("words lose the signs around them, but keep what belongs to them", () => {
  expect(wordsOf("“Kaya A.Ş.”, %12 – €9,310.00.").map(({ before, word, after }) => [before, word, after])).toEqual([
    ["“", "Kaya", ""],
    ["", "A.Ş", ".”,"],
    ["%", "12", ""],
    ["", "–", ""],
    ["€", "9,310.00", "."],
  ])
})
test("words side by side are one blank, and a comma parts them", () => {
  const text = "Compare Hansa Spedition, Porto with May."
  expect(toBlanks(text, new Set([1, 2, 3, 5]))).toEqual({
    sentence: "Compare {1}, {2} with {3}.",
    blanks: [
      { id: "1", words: "Hansa Spedition" },
      { id: "2", words: "Porto" },
      { id: "3", words: "May" },
    ],
  })
})
test("a number that the text uses in braces is not taken", () => {
  const made = toBlanks("Keep {1} and May", new Set([3]))
  expect(made.sentence).toBe("Keep {1} and {2}")
  expect(filled(made.sentence, { 2: "June" }, ["2"])).toBe("Keep {1} and June")
})
test("nothing marked is the text itself", () => {
  expect(toBlanks("Two\nlines", new Set())).toEqual({ sentence: "Two\nlines", blanks: [] })
})
