/** A word that narrows a search instead of being looked for, such as a day or the name of an agent. */
export interface SearchLens {
  id: string
  /** Lenses of one kind add up, such as two agents. Those of different kinds narrow each other, such as an agent and a day. */
  kind: string
  /** What people write for it. An ending may follow a word of five letters or more, so "agent" also finds "agents". List the forms of shorter ones. */
  words: string[]
}
interface Findable {
  title: string
  note?: string
  /** More words that find it. */
  words?: string
  /** The ids of the lenses it is seen through. */
  lenses?: string[]
  /** Stands only among the results of a search, not before it. */
  quiet?: boolean
  /** It was found elsewhere, such as on a server. Its words are not looked at again. */
  matched?: boolean
}
/** A place in the text that a filter has understood. */
export interface LensMark {
  from: number
  to: number
  id: string
}

/** One letter without its case and its accents. Turkish has two letters i, and people type either. */
const foldOne = (letter: string) =>
  letter.normalize("NFD").toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/ı/g, "i")
const fold = (text: string) => [...text].map(foldOne).join("")
const split = (text: string) => text.split(/[^\p{L}\p{N}]+/u).filter(Boolean)

/** Finds the words that narrow the search, wherever they stand, and what is left of the text without them. */
export function readLenses(text: string, lenses: SearchLens[]) {
  // Where each folded letter comes from, because some letters fold into two or none.
  const places: number[] = []
  let folded = ""
  let at = 0
  for (const letter of text) {
    const plain = foldOne(letter)
    for (let i = 0; i < plain.length; i++) places.push(at)
    folded += plain
    at += letter.length
  }
  const marks: LensMark[] = []
  const known = lenses
    .flatMap(({ id, words }) => words.map((word) => ({ id, word: fold(word) })))
    .filter(({ word }) => word)
    .toSorted((a, b) => b.word.length - a.word.length)
  for (const { id, word } of known) {
    for (let start = folded.indexOf(word); start >= 0; start = folded.indexOf(word, start + 1)) {
      if (start > 0 && /[\p{L}\p{N}]/u.test(folded[start - 1]!)) continue
      const ending = /^[’']?[\p{L}\p{N}]*/u.exec(folded.slice(start + word.length))![0]
      if (ending.length > (word.length < 5 ? 0 : 5)) continue
      const [from, to] = [places[start]!, places[start + word.length + ending.length] ?? text.length]
      if (marks.some((mark) => from < mark.to && to > mark.from)) continue
      marks.push({ from, to, id })
    }
  }
  marks.sort((a, b) => a.from - b.from)
  let rest = ""
  let end = 0
  for (const { from, to } of marks) {
    rest += `${text.slice(end, from)} `
    end = to
  }
  return { marks, rest: (rest + text.slice(end)).trim() }
}

/** What a text finds among the hits. Nothing typed finds everything that is not quiet. */
export function findHits<Hit extends Findable>(
  text: string,
  hits: Hit[],
  lenses: SearchLens[],
): { marks: LensMark[]; found: Hit[] } {
  const { marks, rest } = readLenses(text, lenses)
  if (!text.trim()) return { marks, found: hits.filter((hit) => !hit.quiet) }
  const kinds = new Map<string, string[]>()
  for (const { id } of marks) {
    const { kind } = lenses.find((lens) => lens.id === id)!
    kinds.set(kind, [...(kinds.get(kind) ?? []), id])
  }
  const books = hits
    .filter((hit) => hit.matched || [...kinds.values()].every((ids) => ids.some((id) => hit.lenses?.includes(id))))
    .map((hit) => ({ hit, words: split(fold(`${hit.title} ${hit.note ?? ""} ${hit.words ?? ""}`)) }))
  const typed = split(fold(rest))
  const finds = (words: string[], word: string) => words.some((one) => one.startsWith(word))
  // Beside a lens, a word that finds nothing is only a way of speaking: "what did the price agent do yesterday".
  const useful = marks.length > 0 ? typed.filter((word) => books.some(({ words }) => finds(words, word))) : typed
  const found = books
    .filter(({ hit, words }) => hit.matched || useful.every((word) => finds(words, word)))
    .map(({ hit }) => hit)
  const first = useful[0]
  return {
    marks,
    found: first
      ? found.toSorted((a, b) => Number(fold(b.title).startsWith(first)) - Number(fold(a.title).startsWith(first)))
      : found,
  }
}
