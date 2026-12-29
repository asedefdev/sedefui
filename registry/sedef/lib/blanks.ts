/** A sentence in pieces: a string stands as it is, and an object is the place of a blank. */
export type SentencePiece = string | { id: string }

/** Cuts a sentence such as "Compare {supplier} with {month}" at its blanks. Braces around anything else stay words. */
export function piecesOf(sentence: string, ids: string[]): SentencePiece[] {
  return sentence
    .split(/(\{[^{}]+\})/)
    .map((piece) => {
      const id = piece.slice(1, -1)
      return piece.startsWith("{") && ids.includes(id) ? { id } : piece
    })
    .filter((piece) => piece !== "")
}
/** The sentence with what was filled in. What somebody writes into a blank is never read as a blank itself. */
export const filled = (sentence: string, value: Record<string, string>, ids: string[]) =>
  piecesOf(sentence, ids)
    .map((piece) => (typeof piece === "string" ? piece : (value[piece.id] ?? "").trim()))
    .join("")

/** One word of a sentence and what stands around it. */
export interface SentenceWord {
  /** What stands around the word, such as a quote or a comma. It never goes into a blank. */
  before: string
  word: string
  after: string
  /** The space behind it, also a new line. */
  space: string
}
/** The words of a sentence, each without the signs around it. */
export function wordsOf(text: string): SentenceWord[] {
  return [...text.trim().matchAll(/(\S+)(\s*)/gu)].map(([, all = "", space = ""]) => {
    const [, before = "", word = "", after = ""] = all.match(/^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}%€$£₺]*)$/u) ?? []
    // A dash alone has no word in it. It stays what it is.
    return word ? { before, word, after, space } : { before: "", word: all, after: "", space }
  })
}
/** Makes blanks of the marked words. Marked words that stand side by side become one blank, unless a sign parts them. */
export function toBlanks(text: string, marked: ReadonlySet<number>) {
  const words = wordsOf(text)
  const blanks: { id: string; words: string }[] = []
  let sentence = ""
  let number = 0
  for (let at = 0; at < words.length; at++) {
    const { before, word, space } = words[at]!
    let { after } = words[at]!
    let end = space
    if (!marked.has(at)) {
      sentence += before + word + after + end
      continue
    }
    let all = word
    while (joins(words, marked, at)) {
      const next = words[++at]!
      all += end + next.word
      after = next.after
      end = next.space
    }
    do number++
    while (text.includes(`{${number}}`))
    blanks.push({ id: String(number), words: all })
    sentence += `${before}{${number}}${after}${end}`
  }
  return { sentence, blanks }
}
/** Whether a word and the one after it lie in the same blank. */
export const joins = (words: SentenceWord[], marked: ReadonlySet<number>, at: number) =>
  marked.has(at) && marked.has(at + 1) && !words[at]!.after && !words[at + 1]?.before
