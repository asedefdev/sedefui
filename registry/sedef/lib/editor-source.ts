import type { Node } from "prosemirror-model"
import { type EditorContent, markdownOf } from "./document"
import type { EditorDocument } from "./document-schema"
import { htmlOf } from "./document-html"

/** What a text can be seen and changed as. */
export type SourceKind = "markdown" | "html"

/** A text as its source. */
export const sourceOf = (doc: Node, kind: SourceKind) =>
  (kind === "html" ? htmlOf : markdownOf)(doc.toJSON() as EditorDocument)
/** The source as a text that the editor can read. */
export const contentOf = (source: string, kind: SourceKind): EditorContent =>
  kind === "html" ? { html: source } : source
/** Whether somebody is in the middle of a tag. Without its end, everything behind it would be part of it. */
export const isHalf = (source: string, kind: SourceKind) => kind === "html" && /<[a-z/!][^<>]*(?:<|$)/i.test(source)

const signs = {
  html: /<[/!]?[a-z][^<>]*>|&#?\w+;/gi,
  markdown:
    /^[ \t]*(?:>[ \t]?)*(?:#{1,6}|[-*+]|\d+[.)])(?=[ \t])|^[ \t]*>|^[ \t]*```.*$|^[ \t]*-{3,}[ \t]*$|\\(?=[!-/:-@[-`{-~])|\*{1,3}|`+|\]\([^()\s]*\)|(?<!\w)\[|\|(?:[ :|-]+\|$)?/gm,
}
/** A source cut into words and the signs between them. */
export function cutSigns(source: string, kind: SourceKind): { text: string; isSign: boolean }[] {
  const all: { text: string; isSign: boolean }[] = []
  let end = 0
  for (const found of source.matchAll(signs[kind])) {
    if (found.index > end) all.push({ text: source.slice(end, found.index), isSign: false })
    all.push({ text: found[0], isSign: true })
    end = found.index + found[0].length
  }
  if (end < source.length) all.push({ text: source.slice(end), isSign: false })
  return all
}
