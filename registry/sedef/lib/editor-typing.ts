import { InputRule, inputRules, textblockTypeInputRule, wrappingInputRule } from "prosemirror-inputrules"
import { TextSelection } from "prosemirror-state"
import { schema } from "./document-schema"
import { safeLink } from "./markdown"

const { paragraph, heading, line, bullet_list, ordered_list, code_block, blockquote } = schema.nodes

/** Words between two signs lose the signs and get a look once the last sign is typed. */
const between = (pattern: RegExp, name: string, size: number) =>
  new InputRule(
    pattern,
    ({ tr }, _, start, end) => {
      const mark = schema.mark(name)
      // The last sign is not in the text yet.
      const last = end - (size - 1)
      return tr
        .addMark(start + size, last, mark)
        .delete(last, end)
        .delete(start, start + size)
        .removeStoredMark(mark)
    },
    { inCodeMark: false },
  )
const link = new InputRule(
  /(?<!!)\[([^[\]]+)\]\(([^()\s]+)\)$/,
  ({ tr, doc }, match, start, end) => {
    const href = safeLink(match[2]!)
    if (!href) return null
    const words = doc.slice(start + 1, start + 1 + match[1]!.length)
    const mark = schema.mark("link", { href })
    return tr
      .replace(start, end, words)
      .addMark(start, start + words.size, mark)
      .removeStoredMark(mark)
  },
  { inCodeMark: false },
)
const rule = new InputRule(/^---$/, ({ tr, doc }, _, start) => {
  const place = doc.resolve(start)
  if (place.parent.type !== paragraph || place.parent.textContent !== "--") return null
  const from = place.before()
  tr.replaceWith(from, place.after(), [line!.create(), paragraph.create()])
  return tr.setSelection(TextSelection.create(tr.doc, from + 2))
})

/** Markdown becomes what it means while somebody types it. */
export const typing = inputRules({
  rules: [
    textblockTypeInputRule(/^(#{1,3})\s$/, heading!, (match) => ({ level: match[1]!.length })),
    textblockTypeInputRule(/^```$/, code_block!),
    wrappingInputRule(/^\s*>\s$/, blockquote!),
    wrappingInputRule(/^\s*[-*]\s$/, bullet_list!),
    wrappingInputRule(/^(\d+)\.\s$/, ordered_list!, (match) => ({ order: Number(match[1]) })),
    rule,
    between(/(?<!\*)\*\*([^\s*](?:[^*]*[^\s*])?)\*\*$/, "bold", 2),
    between(/(?<![\p{L}\p{N}_])__([^\s_](?:[^_]*[^\s_])?)__$/u, "bold", 2),
    between(/(?<!\*)\*([^\s*](?:[^*]*[^\s*])?)\*$/, "italic", 1),
    between(/(?<![\p{L}\p{N}_])_([^\s_](?:[^_]*[^\s_])?)_$/u, "italic", 1),
    between(/(?<!`)`([^`]+)`$/, "code", 1),
    link,
  ],
})
