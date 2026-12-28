/** The same letters, however they are written: "ce" also finds "Çeviri", and "i" finds "İ" and "ı". */
const fold = (text: string) =>
  text.normalize("NFD").toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/ı/g, "i")

/** Whether a name, or one of its words, begins with what is typed after the @. */
export const beginsWith = (name: string, typed: string) =>
  fold(name)
    .split(/\s+/)
    .some((_, index, words) => words.slice(index).join(" ").startsWith(fold(typed)))

/** Cuts a text where a name is called with an @. The pieces that are names say so. */
export function splitMentions(text: string, names: string[]): { text: string; name?: string }[] {
  if (names.length === 0) return [{ text }]
  // The longest first, so that "Ada Lovelace" is not taken for "Ada".
  const known = names.toSorted((a, b) => b.length - a.length)
  const pattern = new RegExp(
    `(?<![\\p{L}\\p{N}])@(${known.map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?![\\p{L}\\p{N}])`,
    "giu",
  )
  const pieces: { text: string; name?: string }[] = []
  let end = 0
  for (const found of text.matchAll(pattern)) {
    if (found.index > end) pieces.push({ text: text.slice(end, found.index) })
    pieces.push({ text: found[1]!, name: known.find((name) => fold(name) === fold(found[1]!))! })
    end = found.index + found[0].length
  }
  if (end < text.length || pieces.length === 0) pieces.push({ text: text.slice(end) })
  return pieces
}

/** The names that a text calls with an @, each once, in the order of the text. */
export const mentionedIn = (text: string, names: string[]) => [
  ...new Set(splitMentions(text, names).flatMap(({ name }) => name ?? [])),
]
