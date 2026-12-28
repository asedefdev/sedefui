import type { Mark, Node } from "prosemirror-model"
import { ReplaceStep, Transform } from "prosemirror-transform"
import { type EditorContent, nodeOf } from "./document"
import { type Author, by, type EditorDocument, type Place, schema } from "./document-schema"
import { splitMentions } from "./mentions"
import { sameWords } from "./words"

interface Token extends Place {
  text: string
  block: number
  mark?: Mark
}
function tokensOf(doc: Node): Token[] {
  const all: Token[] = []
  doc.descendants((node, pos) => {
    if (!node.isText) return
    const block = doc.resolve(pos).start()
    for (const match of node.text!.matchAll(/\S+/g))
      all.push({
        text: match[0],
        from: pos + match.index,
        to: pos + match.index + match[0].length,
        block,
        mark: node.marks.find((mark) => mark.type === schema.marks.by),
      })
  })
  return all
}

/** Every word that was there before keeps its author, and the others get this one. Gives back where those stand. */
function sign(transform: Transform, before: Token[], author: Author): Place[] {
  const tokens = tokensOf(transform.doc)
  const same = new Map(
    sameWords(
      before.map((one) => one.text),
      tokens.map((one) => one.text),
    ).map(([i, j]) => [j, i]),
  )
  // One old word between new ones counts as new, because nobody writes that way.
  tokens.forEach((one, at) => {
    const [last, next] = [tokens[at - 1], tokens[at + 1]]
    if (
      same.has(at) &&
      last?.block === one.block &&
      next?.block === one.block &&
      !same.has(at - 1) &&
      !same.has(at + 1)
    )
      same.delete(at)
  })
  const fresh: Place[] = []
  tokens.forEach((one, at) => {
    const from = same.get(at)
    const next = tokens[at + 1]
    // The space behind a word goes with it, so that what one author wrote stands on one bed.
    const to =
      next?.block === one.block && next.from - one.to < 3 && same.has(at) === same.has(at + 1) ? next.from : one.to
    const mark = from === undefined ? by(author) : before[from]!.mark
    if (mark) transform.addMark(one.from, to, mark)
    if (from !== undefined) return
    if (fresh.at(-1)?.to === one.from) fresh.at(-1)!.to = to
    else fresh.push({ from: one.from, to })
  })
  return fresh
}

/** An older state of a document. */
export interface EditorVersion {
  document: EditorDocument
  /** What was new in it. */
  fresh?: Place[]
}
/** From the texts of all versions, from the first to the last: who wrote which word, and what each version wrote anew. */
export function versionsOf(versions: (Author & { text: string | { html: string } })[]): EditorVersion[] {
  let before: Token[] = []
  return versions.map(({ text, ...author }, index) => {
    const transform = new Transform(nodeOf(text))
    const fresh = sign(transform, before, author)
    before = tokensOf(transform.doc)
    return { document: transform.doc.toJSON() as EditorDocument, fresh: index === 0 ? [] : fresh }
  })
}

/** A document after somebody has changed its source. Whatever they left alone still belongs to whoever wrote it. */
export function rewrite(before: Node, content: EditorContent, author: Author): Node {
  const { mention, code_block } = schema.nodes
  const called = new Map<string, Node>()
  before.descendants((node) => {
    if (node.type === mention) called.set(node.attrs.name as string, node)
  })
  const transform = new Transform(nodeOf(content))
  // A source only has the name of somebody who is called. Who that is, the document still knows.
  const names = [...called.keys()]
  const places: (Place & { name: string })[] = []
  transform.doc.descendants((node, pos, parent) => {
    if (node.type === mention && called.has(node.attrs.name as string))
      places.push({ from: pos, to: pos + 1, name: node.attrs.name as string })
    if (!node.isText || parent?.type === code_block || schema.marks.code!.isInSet(node.marks)) return
    let from = pos
    for (const { text, name } of splitMentions(node.text!, names)) {
      const to = from + text.length + (name === undefined ? 0 : 1)
      if (name !== undefined) places.push({ from, to, name })
      from = to
    }
  })
  for (const { from, to, name } of places.toReversed()) transform.replaceWith(from, to, called.get(name)!)
  sign(transform, tokensOf(before), author)
  return transform.doc
}

/** Turns a document into another one, and touches only what is different. */
export function turnInto(transform: Transform, next: Node) {
  const { content } = transform.doc
  const from = content.findDiffStart(next.content)
  const end = content.findDiffEnd(next.content)
  if (from === null || !end) return
  // In "aa" that becomes "aaa", both ends would claim the same letter.
  const more = Math.max(0, from - Math.min(end.a, end.b))
  transform.step(new ReplaceStep(from, end.a + more, next.slice(from, end.b + more)))
}
