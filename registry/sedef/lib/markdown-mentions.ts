import type { Block, Piece } from "./markdown"
import { beginsWith, type Callable, splitCalls, whoIsMeant } from "./mentions"

/**
 * Marks the names that a Markdown text calls with an @, in the order of the text. Code and links are left alone.
 * raw also says who was called, so that a part is drawn again when somebody else is meant.
 */
export function markCalls(blocks: Block[], people: Callable[], called?: string[]): Block[] {
  if (people.length === 0) return blocks
  const meant = whoIsMeant(people, called)
  const inPieces = (pieces: Piece[]) =>
    pieces.flatMap((piece) =>
      piece.code || piece.href
        ? piece
        : splitCalls(piece.text, people, meant).map(({ text, person }) => ({
            ...piece,
            text,
            ...(person && { person: person.id }),
          })),
    )
  const inBlock = (block: Block): Block => {
    if (!block.raw.includes("@")) return block
    const next: Block =
      block.type === "heading" || block.type === "paragraph"
        ? { ...block, text: inPieces(block.text) }
        : block.type === "list"
          ? {
              ...block,
              items: block.items.map((item) => ({ text: inPieces(item.text), blocks: item.blocks.map(inBlock) })),
            }
          : block.type === "table"
            ? { ...block, head: block.head.map(inPieces), rows: block.rows.map((row) => row.map(inPieces)) }
            : block.type === "quote"
              ? { ...block, blocks: block.blocks.map(inBlock) }
              : block
    const ids = JSON.stringify(next).match(/"person":"(?:[^"\\]|\\.)*"/g)
    return ids ? { ...next, raw: `${next.raw}\n${ids.join("")}` } : next
  }
  return blocks.map(inBlock)
}

/** While a text is written, a name at its end may still go on: "@Ada" waits until it is clear that it is not "@Ada Lovelace". */
export function withoutHalfCall(text: string, people: Callable[]) {
  const at = /(?<![\p{L}\p{N}])@([^@\n]{0,80})$/u.exec(text)
  const typed = at?.[1]!.trim()
  if (!at || !people.some(({ name }) => name.length > typed!.length && beginsWith(name, typed!))) return text
  return text.slice(0, at.index).trimEnd()
}
