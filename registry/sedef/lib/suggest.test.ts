import { expect, test } from "vitest"
import { applySuggestion, changesOf } from "./suggest"
import { sameWords } from "./words"

const run = (old: string, next: string) =>
  changesOf(old, next)
    .toReversed()
    .reduce((text, { from, to, text: word }) => text.slice(0, from) + word + text.slice(to), old)
const pairs: [string, string][] = [
  ["You can send it back within 30 days.", "You can send it back within 14 days."],
  ["Drop the parcel off.", "Drop the parcel off. We pay for the shipping."],
  ["Drop the parcel off. We pay for it.", "Drop the parcel off."],
  ["One two three four five six.", "Two words."],
  ["Bunu bankacılar söyler.", "Bunu herkes söyler, bankacılar da."],
  ["إذا لم يعجبك المنتج يمكنك إعادته خلال ٣٠ يومًا.", "يمكنك إعادة المنتج خلال ١٤ يومًا."],
  ["Same.", "Same."],
  ["a b c d e", "a x c y e"],
  ["Gone.", ""],
  ["b c", "a b c"],
  ["a b", "b"],
]
test.each(pairs)("%s → %s", (old, next) => expect(run(old, next).trim()).toBe(next))
test("only the words that differ are marked", () => {
  expect(changesOf(...pairs[0]!)).toEqual([{ from: 28, to: 31, text: "14 " }])
  expect(changesOf(...pairs[1]!)).toEqual([{ from: 20, to: 20, text: " We pay for the shipping." }])
  expect(changesOf("Same.", "Same.")).toEqual([])
})
test("one word that happens to be the same does not cut a new sentence in two", () => {
  expect(
    changesOf(
      "The amount is returned to the card after the checks are complete.",
      "Your money is on your card within a week.",
    ),
  ).toHaveLength(1)
})
test("a text without the sentence stays as it is", () => {
  expect(applySuggestion("A. B. C.", { old: "B.", new: "D $& E." })).toBe("A. D $& E. C.")
  expect(applySuggestion("A.", { old: "B.", new: "D." })).toBe("A.")
})
test("the same words are found in order", () => {
  expect(sameWords(["a", "b", "c", "d"], ["a", "c", "x", "d"])).toEqual([
    [0, 0],
    [2, 1],
    [3, 3],
  ])
  const start = performance.now()
  sameWords(
    Array.from({ length: 9000 }, (_, i) => `a${i}`),
    Array.from({ length: 9000 }, (_, i) => `b${i}`),
  )
  expect(performance.now() - start).toBeLessThan(500)
})
