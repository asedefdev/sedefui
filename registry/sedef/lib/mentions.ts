/** The same letters, however they are written: "ce" also finds "Çeviri", and "i" finds "İ" and "ı". */
const fold = (text: string) =>
  text.normalize("NFD").toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/ı/g, "i")

/** Whether a name, or one of its words, begins with what is typed after the @. */
export const beginsWith = (name: string, typed: string) =>
  fold(name)
    .split(/\s+/)
    .some((_, index, words) => words.slice(index).join(" ").startsWith(fold(typed)))

/** An @ and one of the names after it. What may not follow is added to the end of a word. */
const callOf = (names: string[], notAfter = "") =>
  new RegExp(
    // The longest first, so that "Ada Lovelace" is not taken for "Ada".
    `(?<![\\p{L}\\p{N}])@(${names
      .toSorted((a, b) => b.length - a.length)
      .map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      .join("|")})(?![\\p{L}\\p{N}]${notAfter})`,
    "giu",
  )

/** Cuts a text where a name is called with an @. The pieces that are names say so. */
export function splitMentions(text: string, names: string[]): { text: string; name?: string }[] {
  if (names.length === 0) return [{ text }]
  const pattern = callOf(names)
  const pieces: { text: string; name?: string }[] = []
  let end = 0
  for (const found of text.matchAll(pattern)) {
    if (found.index > end) pieces.push({ text: text.slice(end, found.index) })
    pieces.push({ text: found[1]!, name: names.find((name) => fold(name) === fold(found[1]!))! })
    end = found.index + found[0].length
  }
  if (end < text.length || pieces.length === 0) pieces.push({ text: text.slice(end) })
  return pieces
}

/** The names that a text calls with an @, each once, in the order of the text. */
export const mentionedIn = (text: string, names: string[]) => [
  ...new Set(splitMentions(text, names).flatMap(({ name }) => name ?? [])),
]

/** Somebody who can be called. Two may have the same name, so the id tells them apart. */
export interface Callable {
  id: string
  /** Without the @. */
  name: string
}

/**
 * Code, links and addresses. An @ in them calls nobody.
 * Each kind is only tried where it can begin, so that a long text without spaces takes no longer than any other.
 */
const untouched =
  /```[\s\S]*?(?:```|$)|(?<!`)(`+)(?!`)[^\n]*?(?<!`)\1(?!`)|!?\[[^[\]\n]*\]\((?:(?!\]\()[^)\s])*\)|(?:https?:\/\/|www\.)\S+|(?<![\p{L}\p{N}-]|[\p{L}\p{N}-]\.)[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+\/\S*/giu

/** Where a text calls somebody, from the @ to the end of the name. Unlike splitMentions, it leaves code, links and addresses alone. */
export function callsIn(text: string, people: Callable[]) {
  if (people.length === 0 || !text.includes("@")) return []
  // "@ada.example" and "@ada/tools" are addresses, too.
  const calls = [...text.matchAll(callOf([...new Set(people.map(({ name }) => name))], "|[./-][\\p{L}\\p{N}]"))].map(
    (found) => ({ start: found.index, end: found.index + found[0].length, name: found[1]! }),
  )
  if (calls.length === 0) return []
  const skipped = [...text.matchAll(untouched)].map(({ index, 0: { length } }) => ({ from: index, to: index + length }))
  // Both stand in the order of the text.
  let at = 0
  return calls.filter(({ start }) => {
    while (skipped[at] && skipped[at]!.to <= start) at++
    return !skipped[at] || start < skipped[at]!.from
  })
}

/**
 * Says who is meant, call after call. called has one id for each call, in the order of the text: it tells two people with the same name apart, and whoever is not in it stays plain text.
 * Without it, a name means the first who has it.
 */
export function whoIsMeant<P extends Callable>(people: P[], called?: string[]) {
  const left = called?.flatMap((id) => people.find((one) => one.id === id) ?? [])
  const last = new Map<string, P>()
  return (name: string): P | undefined => {
    const own = fold(name)
    if (!left) return people.find((one) => fold(one.name) === own)
    const at = left.findIndex((one) => fold(one.name) === own)
    if (at >= 0) last.set(own, left.splice(at, 1)[0]!)
    return last.get(own)
  }
}

/** Cuts a text where somebody is called. The text of such a piece is the name as it was written, without the @. */
export function splitCalls<P extends Callable>(
  text: string,
  people: P[],
  meant: (name: string) => P | undefined = whoIsMeant(people),
): { text: string; person?: P }[] {
  const pieces: { text: string; person?: P }[] = []
  let end = 0
  for (const call of callsIn(text, people)) {
    const person = meant(call.name)
    if (!person) continue
    if (call.start > end) pieces.push({ text: text.slice(end, call.start) })
    pieces.push({ text: call.name, person })
    end = call.end
  }
  if (end < text.length) pieces.push({ text: text.slice(end) })
  return pieces
}

/** Who is called after a change of the text. Those in the parts that stayed the same are still the same people. */
export function carryCalls<P extends Callable>(
  before: { text: string; ids: string[] },
  text: string,
  people: P[],
): string[] {
  const old = callsIn(before.text, people)
  const shorter = Math.min(before.text.length, text.length)
  let head = 0
  while (head < shorter && before.text[head] === text[head]) head++
  let tail = 0
  while (tail < shorter - head && before.text.at(-1 - tail) === text.at(-1 - tail)) tail++
  const grown = text.length - before.text.length
  const meant = whoIsMeant(people)
  return callsIn(text, people).map(({ start, name }) => {
    const place = start < head ? start : start >= text.length - tail ? start - grown : -1
    const id = before.ids[old.findIndex((one) => one.start === place && fold(one.name) === fold(name))]
    return id ?? meant(name)!.id
  })
}
