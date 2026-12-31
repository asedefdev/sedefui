/** Words that share one look. */
export interface Piece {
  text: string
  bold?: true
  italic?: true
  code?: true
  href?: string
  /** The id of the one whose name this is. Nothing in this file sets it: see lib/markdown-mentions. */
  person?: string
}
/** One entry of a list. It may hold a list of its own. */
export interface Item {
  text: Piece[]
  blocks: Block[]
}
/** raw is what it was made from, so that a part that has not changed can be told at once. */
export type Block = { raw: string } & (
  | { type: "heading"; level: 1 | 2 | 3; text: Piece[] }
  | { type: "paragraph"; text: Piece[] }
  | { type: "list"; ordered: boolean; start: number; items: Item[] }
  | { type: "table"; head: Piece[][]; rows: Piece[][][] }
  | { type: "code"; language: string; text: string }
  | { type: "quote"; blocks: Block[] }
  | { type: "line" }
)

/** Only addresses that open a page, a mail or a call. An agent may have read "javascript:" somewhere. */
export const safeLink = (href: string) =>
  /^(?:https?:|mailto:|tel:|[/#?.]|[^:]*$)/i.test(href.trim()) ? href.trim() : undefined

const inline = new RegExp(
  [
    /\\([!-/:-@[-`{-~])/u, // 1: a sign that is meant as it stands
    /(?<!`)(`+)(?!`)([^]+?)(?<!`)\2(?!`)/u, // 2 and 3: two or more signs hold code that has one in it
    /!?\[([^[\]]+)\]\(([^()\s]*(?:\([^()\s]*\)[^()\s]*)*)(?:\s+"[^"]*")?\)/u, // 4 and 5
    /\*\*(?=\S)(.+?)(?<=\S)\*\*(?!\*)/u, // 6
    /(?<![\p{L}\p{N}_])__(?=\S)(.+?)(?<=\S)__(?![\p{L}\p{N}_])/u, // 7
    /\*(?=[^\s*])(.+?)(?<=[^\s*])\*(?!\*)/u, // 8
    /(?<![\p{L}\p{N}_])_(?=[^\s_])(.+?)(?<=[^\s_])_(?![\p{L}\p{N}_])/u, // 9
    /https?:\/\/[^\s<>()]*[^\s<>().,;:!?'"*_]/u, // An address that stands by itself
  ]
    .map((one) => one.source)
    .join("|"),
  "gu",
)

/** The words of a line with what the marks around them say. A picture becomes a link, because loading it would tell its address that somebody reads this. */
export function pieces(text: string, look: Omit<Piece, "text"> = {}): Piece[] {
  const all: Piece[] = []
  const add = (text: string, more: Omit<Piece, "text"> = {}) => {
    if (!text) return
    const [piece, last] = [{ ...look, ...more, text }, all.at(-1)]
    if (
      last &&
      last.bold === piece.bold &&
      last.italic === piece.italic &&
      last.code === piece.code &&
      last.href === piece.href
    )
      last.text += text
    else all.push(piece)
  }
  let end = 0
  for (const found of text.matchAll(inline)) {
    add(text.slice(end, found.index))
    end = found.index + found[0].length
    const [whole, sign, , code, words, href, bold, alsoBold, italic, alsoItalic] = found
    if (sign !== undefined) add(sign)
    // One space on both sides only keeps a sign away from the marks.
    else if (code) add(/^ [^]*[^ ][^]* $/.test(code) ? code.slice(1, -1) : code, { code: true })
    else if (words) all.push(...pieces(words, { ...look, ...(safeLink(href!) && { href: safeLink(href!) }) }))
    else if (bold ?? alsoBold) all.push(...pieces((bold ?? alsoBold)!, { ...look, bold: true }))
    else if (italic ?? alsoItalic) all.push(...pieces((italic ?? alsoItalic)!, { ...look, italic: true }))
    else add(whole, look.href ? {} : { href: whole })
  }
  add(text.slice(end))
  return all
}

const heading = /^ {0,3}(#{1,6})\s+(.+?)\s*#*$/
const fence = /^ {0,3}```\s*([^\s`]*)[^`]*$/
const item = /^( {0,3})(?:([-*+])|(\d{1,9})[.)])\s+(.*)$/
const rule = /^ {0,3}(?:(?:- *){3,}|(?:\* *){3,}|(?:_ *){3,})$/
const quote = /^ {0,3}> ?/
const under = /^\s*\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)*\|?\s*$/
const isTable = (line: string, next?: string) =>
  line.includes("|") && next !== undefined && next.includes("-") && next.includes("|") && under.test(next)
const cells = (line: string) =>
  line
    .trim()
    .replace(/^\||(?<!\\)\|$/g, "")
    .split(/(?<!\\)\|/)
    .map((cell) => pieces(cell.trim().replaceAll("\\|", "|")))

/** The parts of a Markdown text: headings, paragraphs, lists in lists, tables, code and quotes. HTML in it stays text. */
export function blocksOf(text: string, depth = 0): Block[] {
  // Nobody can follow deeper, and a broken text must not run away.
  if (depth > 8) return [{ type: "paragraph", text: [{ text }], raw: text }]
  const lines = text.replaceAll("\r\n", "\n").replaceAll("\t", "    ").split("\n")
  const blocks: Block[] = []
  const starts = (at: number) => {
    const line = lines[at]!
    return (
      heading.test(line) ||
      fence.test(line) ||
      item.test(line) ||
      rule.test(line) ||
      quote.test(line) ||
      isTable(line, lines[at + 1])
    )
  }
  for (let at = 0; at < lines.length; at++) {
    const line = lines[at]!
    if (!line.trim()) continue
    const first = at
    const raw = () => lines.slice(first, at + 1).join("\n")
    const [title, code, point] = [heading.exec(line), fence.exec(line), item.exec(line)]
    if (title)
      blocks.push({ type: "heading", level: Math.min(3, title[1]!.length) as 1, text: pieces(title[2]!), raw: raw() })
    else if (code) {
      const inside: string[] = []
      while (++at < lines.length && !/^ {0,3}```\s*$/.test(lines[at]!)) inside.push(lines[at]!)
      blocks.push({ type: "code", language: code[1]!, text: inside.join("\n"), raw: raw() })
    } else if (rule.test(line)) blocks.push({ type: "line", raw: raw() })
    else if (quote.test(line)) {
      while (lines[at + 1] !== undefined && quote.test(lines[at + 1]!)) at++
      blocks.push({
        type: "quote",
        blocks: blocksOf(
          lines
            .slice(first, at + 1)
            .map((one) => one.replace(quote, ""))
            .join("\n"),
          depth + 1,
        ),
        raw: raw(),
      })
    } else if (isTable(line, lines[at + 1])) {
      at++
      const head = cells(line)
      const rows: Piece[][][] = []
      while (lines[at + 1]?.includes("|")) {
        const row = cells(lines[++at]!)
        rows.push(head.map((_, column) => row[column] ?? []))
      }
      blocks.push({ type: "table", head, rows, raw: raw() })
    } else if (point) {
      const ordered = point[3] !== undefined
      const items: string[][] = [[point[4]!]]
      for (; at + 1 < lines.length; at++) {
        const next = lines[at + 1]!
        const more = item.exec(next)
        if (more && more[1]!.length < 2) {
          if ((more[3] !== undefined) !== ordered || rule.test(next)) break
          items.push([more[4]!])
        } else if (/^ {2,}\S/.test(next)) items.at(-1)!.push(next.replace(/^ {2,4}/, ""))
        else if (!next.trim() && /^ {2,}\S/.test(lines[at + 2] ?? "")) items.at(-1)!.push("")
        // An empty line between two points does not end the list.
        else if (
          !next.trim() &&
          item.test(lines[at + 2] ?? "") &&
          (item.exec(lines[at + 2]!)![3] !== undefined) === ordered &&
          !rule.test(lines[at + 2]!)
        )
          continue
        else if (next.trim() && lines[at]!.trim() && !starts(at + 1)) items.at(-1)!.push(next)
        else break
      }
      blocks.push({
        type: "list",
        ordered,
        start: ordered ? Number(point[3]) : 1,
        raw: raw(),
        items: items.map((inside) => {
          const all = blocksOf(inside.join("\n"), depth + 1)
          const text = all[0]?.type === "paragraph" ? all[0].text : []
          return { text, blocks: text.length ? all.slice(1) : all }
        }),
      })
    } else {
      // Two spaces or a \ at the end of a line start a new one.
      while (!/(?: {2}|\\)$/.test(lines[at]!) && lines[at + 1]?.trim() && !starts(at + 1)) at++
      blocks.push({
        type: "paragraph",
        text: pieces(
          lines
            .slice(first, at + 1)
            .map((one) => one.trim())
            .join(" ")
            .replace(/\\$/, ""),
        ),
        raw: raw(),
      })
    }
  }
  return blocks
}

/** What can be shown of a text that is still being written. Half a word, half a row and half a mark wait. */
export function readable(text: string) {
  if ((text.match(/^ {0,3}```/gm)?.length ?? 0) % 2) return text.slice(0, text.lastIndexOf("\n") + 1)
  const lines = text.slice(0, text.search(/(?<!\S)\S*$/)).split("\n")
  const last = lines.at(-1)!
  if (last.trimStart().startsWith("|") || /^\s*(?:#{1,6}|[-*+]|\d+[.)]|>|`+\w*)?\s*$/.test(last)) lines.pop()
  // A table begins once its head is complete.
  if (lines.at(-1)?.trimStart().startsWith("|") && !lines.at(-2)?.trimStart().startsWith("|")) lines.pop()
  let shown = lines.join("\n").trimEnd()
  const start = shown.lastIndexOf("\n") + 1
  shown =
    shown.slice(0, start) +
    shown
      .slice(start)
      .replace(/!?\[[^\]]{0,200}(?:\]\([^)]*)?$/, "")
      .trimEnd()
  const half = (mark: string, isOdd: boolean) => {
    if (isOdd) shown = shown.endsWith(mark) ? shown.slice(0, -mark.length) : shown + mark
  }
  const line = shown.slice(start)
  if (/^\s*```/.test(line)) return shown
  // Code that is still open closes with as many signs as it began with. Some of them may be there already.
  const open = (line.match(/`+/g) ?? []).reduce<string | undefined>(
    (mark, run) => (mark === undefined ? run : run === mark ? undefined : mark),
    undefined,
  )
  if (open) {
    const [end] = /`*$/.exec(shown)!
    shown = shown.slice(0, shown.length - end.length)
    if (line.replace(/`*$/, "").includes(open)) shown += open
  }
  const rest = line.replace(/(?<!`)(`+)(?!`)(?:.*?(?<!`)\1(?!`)|.*$)|\\./g, "").replace(/^\s*[*+-] /, "")
  // The inner one closes first.
  half("*", (rest.replaceAll("**", "").match(/\*(?=\S)|(?<=\S)\*/g)?.length ?? 0) % 2 === 1)
  half("_", /(?<![\p{L}\p{N}_])_(?=[^\s_])[^_]*$/u.test(rest))
  half("**", (rest.split("**").length - 1) % 2 === 1)
  return shown.trimEnd()
}
