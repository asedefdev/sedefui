import type { Mark, Node } from "prosemirror-model"
import type { Transaction } from "prosemirror-state"
import { type Author, by, type Place, schema } from "./document-schema"
import { changesOf, type Suggestion, type WordChange } from "./suggest"

/** The words of a paragraph, and where each letter stands in it. The name of somebody who is called is many letters, but one thing. */
function lettersOf(node: Node) {
  let text = ""
  const places: number[] = []
  node.forEach((one, offset) => {
    const own = one.isText ? one.text! : `@${one.attrs.name ?? ""}`
    for (let i = 0; i < own.length; i++) places.push(one.isText || i === 0 ? offset + i : offset + 1)
    text += own
  })
  places.push(node.content.size)
  return { text, places }
}
const sentences = new Intl.Segmenter(undefined, { granularity: "sentence" })
const cut = (text: string) =>
  [...sentences.segment(text)]
    .map(({ segment, index }) => ({ text: segment.trim(), from: index + segment.length - segment.trimStart().length }))
    .filter((one) => one.text)

/** Where a sentence stands. If there are several like it, the one that is closest to near. */
export function find(doc: Node, sentence: string, near = 0): Place | undefined {
  let found: Place | undefined
  if (sentence)
    doc.descendants((node, pos) => {
      if (!node.isTextblock) return true
      const { text, places } = lettersOf(node)
      for (let at = text.indexOf(sentence); at >= 0; at = text.indexOf(sentence, at + 1)) {
        const place = { from: pos + 1 + places[at]!, to: pos + 1 + places[at + sentence.length]! }
        if (!found || Math.abs(place.from - near) < Math.abs(found.from - near)) found = place
      }
      return false
    })
  return found
}
/** The sentence around a place. */
export function sentenceAt(doc: Node, at: number): (Place & { text: string }) | undefined {
  const place = doc.resolve(at)
  if (!place.parent.isTextblock) return
  const { text, places } = lettersOf(place.parent)
  const found = cut(text).findLast((one) => places[one.from]! <= place.parentOffset) ?? cut(text)[0]
  return (
    found && {
      text: found.text,
      from: place.start() + places[found.from]!,
      to: place.start() + places[found.from + found.text.length]!,
    }
  )
}

/** A suggestion at its place in the document. */
export interface Offer extends Place {
  id: string
  by?: string
  ops: WordChange[]
  suggestion: Suggestion
}
/** Only the words that change, never the whole sentence. */
export function offerOf(doc: Node, suggestion: Suggestion, near?: number): Offer | undefined {
  const place = find(doc, suggestion.old, near)
  if (!place) return
  const start = doc.resolve(place.from)
  const { text, places } = lettersOf(start.parent)
  const first = text.indexOf(suggestion.old, places.indexOf(start.parentOffset))
  const at = (offset: number) => start.start() + places[first + offset]!
  return {
    id: suggestion.id,
    by: suggestion.by,
    ...place,
    ops: changesOf(suggestion.old, suggestion.new).map((one) => ({
      from: at(one.from),
      to: at(one.to),
      text: one.text,
    })),
    suggestion,
  }
}
/** Writes changes into the text in the name of an author. The last one goes first, so that the places of the others stay right. */
export function apply(tr: Transaction, ops: WordChange[], author: Author) {
  for (const { from, to, text } of ops.toReversed()) {
    if (!text) {
      tr.delete(from, to)
      continue
    }
    const place = tr.doc.resolve(from)
    // Words that replace bold ones are bold, too.
    const marks = (to > from ? tr.doc.resolve(from + 1).marks() : place.marks()).filter(
      (one) => one.type !== schema.marks.by,
    )
    tr.replaceWith(from, to, schema.text(text, place.parent.type.allowedMarks(by(author).addToSet(marks))))
  }
  return tr
}

/** A sentence and whoever wrote most of it. */
export interface Sentence extends Place, Author {}
/** Every sentence belongs to whoever wrote most of it. */
export function sentencesOf(doc: Node, range: Place = { from: 0, to: doc.content.size }): Sentence[] {
  const all: Sentence[] = []
  doc.nodesBetween(range.from, range.to, (node, pos) => {
    if (!node.isTextblock) return true
    const { text, places } = lettersOf(node)
    for (const found of cut(text)) {
      const [from, to] = [pos + 1 + places[found.from]!, pos + 1 + places[found.from + found.text.length]!]
      const shares = new Map<Mark, number>()
      doc.nodesBetween(from, to, (one, at) => {
        const mark = one.isInline && one.marks.find((mark) => mark.type === schema.marks.by)
        if (!mark) return
        const known = [...shares.keys()].find((other) => other.eq(mark)) ?? mark
        shares.set(known, (shares.get(known) ?? 0) + Math.min(to, at + one.nodeSize) - Math.max(from, at))
      })
      const mark = [...shares].sort((a, b) => b[1] - a[1])[0]?.[0]
      if (mark) all.push({ from, to, who: mark.attrs.who as string, ok: (mark.attrs.ok as string | null) ?? undefined })
    }
    return false
  })
  return all
}
