import { sameWords } from "./words"

/** Another wording of one sentence, and why. */
export interface Suggestion {
  id: string
  /** The sentence as it is in the text now. */
  old: string
  /** The whole sentence as it would be. Only the words that differ are marked. */
  new: string
  /** One or two plain sentences. */
  why: string
  /** Where the reason comes from, such as "Terms of sale, clause 4". */
  source?: string
  /** The id of who suggests it. */
  by?: string
}
/** Words that take the place of others. */
export interface WordChange {
  from: number
  to: number
  text: string
}

/** Which words change between two wordings, as places in the old one. A single old word between new ones counts as new, because nobody reads that way. */
export function changesOf(old: string, next: string): WordChange[] {
  const [before, after] = [old, next].map((text) =>
    [...text.matchAll(/\S+\s*/g)].map((match) => ({ text: match[0], word: match[0].trim(), at: match.index })),
  ) as [{ text: string; word: string; at: number }[], { text: string; word: string; at: number }[]]
  const same = sameWords(
    before.map((one) => one.word),
    after.map((one) => one.word),
  )
  const kept = same.filter(([a, b], index) => {
    const [last, next] = [same[index - 1], same[index + 1]]
    return (
      (a === 0 && b === 0) ||
      (a === before.length - 1 && b === after.length - 1) ||
      (last?.[0] === a - 1 && last[1] === b - 1) ||
      (next?.[0] === a + 1 && next[1] === b + 1)
    )
  })
  const changes: WordChange[] = []
  let [i, j] = [0, 0]
  for (const [a, b] of [...kept, [before.length, after.length] as const]) {
    if (a > i || b > j) {
      const text = after
        .slice(j, b)
        .map((one) => one.text)
        .join("")
      const [from, to] = [before[i]?.at ?? old.length, before[a]?.at ?? old.length]
      // The space goes with the word, so there is one on neither side at the end of the text, or on both.
      const isEnd = a >= before.length
      changes.push({
        from,
        to,
        text:
          i >= before.length && !/\s$/.test(old) ? ` ${text}` : !isEnd && text && !/\s$/.test(text) ? `${text} ` : text,
      })
    }
    ;[i, j] = [a + 1, b + 1]
  }
  return changes
}

/** The text with a suggestion in it. A text that no longer holds the old sentence stays as it is. */
export const applySuggestion = (text: string, { old, new: next }: Pick<Suggestion, "old" | "new">) => {
  const at = text.indexOf(old)
  return at < 0 ? text : text.slice(0, at) + next + text.slice(at + old.length)
}

/** What goes and what comes, in a text. */
export const gone =
  "text-muted-foreground line-through decoration-foreground/35 transition-colors duration-200 motion-reduce:transition-none"
/** How new words look: on a bed. */
export const fresh =
  "rounded-[0.55em] box-decoration-clone bg-bed px-[0.25em] py-[0.1em] no-underline transition duration-200 data-on:bg-plate data-on:shadow-raised motion-reduce:transition-none"
