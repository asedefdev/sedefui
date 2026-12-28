import { DOMParser as Reader, Fragment, type Mark, type Node } from "prosemirror-model"
import { type Author, by, type EditorDocument, schema } from "./document-schema"
import { safeLink } from "./markdown"

const parts = "p,div,h1,h2,h3,h4,h5,h6,ul,ol,li,dl,dt,dd,blockquote,pre,section,article,header,footer,figure,figcaption"

/** The cells of a table that hold the whole page, as in a mail, are no table. */
function unwrapLayout(root: HTMLElement) {
  for (let table = root.querySelector("table:has(table)"); table; table = root.querySelector("table:has(table)")) {
    const cells = [...(table as HTMLTableElement).rows].flatMap((row) => [...row.cells])
    table.replaceWith(
      ...cells.map((cell) => {
        const part = root.ownerDocument.createElement("div")
        part.append(...cell.childNodes)
        return part
      }),
    )
  }
}
/** Every row gets as many cells as the longest, because the editor knows no cell that is wider or higher than one. */
function evenRows(table: HTMLTableElement) {
  if (table.caption) table.before(...table.caption.childNodes)
  table.caption?.remove()
  const empty = () => table.ownerDocument.createElement("td")
  const rows = [...table.rows]
  rows.forEach((row, at) => {
    for (const cell of [...row.cells]) {
      // Nobody writes wider tables, and a number in a page must not fill the memory.
      const [wide, high] = [Math.min(cell.colSpan, 50), Math.min(cell.rowSpan, rows.length - at)]
      for (let i = 1; i < wide; i++) cell.after(empty())
      for (let i = 1; i < high; i++) {
        const below = rows[at + i]!
        for (let j = 0; j < wide; j++) below.insertBefore(empty(), below.cells[cell.cellIndex] ?? null)
      }
    }
  })
  const width = Math.max(0, ...rows.map((row) => row.cells.length))
  if (width === 0) return table.remove()
  for (const row of rows) while (row.cells.length < width) row.append(empty())
}
/** A cell holds words and nothing else, so what stood in lines stands behind each other. */
function flattenCell(cell: Element) {
  for (const br of cell.querySelectorAll("br")) br.replaceWith(" ")
  for (const part of cell.querySelectorAll(parts)) part.replaceWith(" ", ...part.childNodes, " ")
}
/** A new line begins a new paragraph, as it does while somebody types. */
function breakLines(root: HTMLElement) {
  for (const br of root.querySelectorAll("br")) {
    const block = br.closest("p,div,h1,h2,h3,h4,h5,h6,li,dt,dd,blockquote,pre")!
    if (block.matches("pre")) {
      br.replaceWith("\n")
      continue
    }
    const range = root.ownerDocument.createRange()
    range.setStartAfter(br)
    range.setEnd(block, block.childNodes.length)
    const rest = range.extractContents()
    br.remove()
    if (!rest.textContent.trim() && !rest.querySelector("hr,table")) continue
    const isWhole = block.matches("p,div,h1,h2,h3,h4,h5,h6")
    const next = isWhole ? (block.cloneNode() as Element) : root.ownerDocument.createElement("div")
    next.append(rest)
    if (isWhole) block.after(next)
    else block.append(next)
  }
}
/** HTML from anywhere, brought into the shape that the editor knows. Nothing in it is loaded or run. */
export function tidyHtml(html: string): HTMLElement {
  const page = new DOMParser().parseFromString(html, "text/html")
  const root = page.createElement("div")
  root.append(...page.body.childNodes)
  page.body.append(root)
  // A picture becomes a link, because loading it would tell its address that somebody reads this.
  for (const image of root.querySelectorAll("img")) {
    const [words, href] = [image.alt.trim(), safeLink(image.getAttribute("src") ?? "")]
    const link = page.createElement("a")
    link.append(words)
    if (href) link.setAttribute("href", href)
    if (!words) image.remove()
    else image.replaceWith(href && !image.closest("a") ? link : words)
  }
  unwrapLayout(root)
  for (const table of root.querySelectorAll("table")) evenRows(table)
  for (const cell of root.querySelectorAll("td,th")) flattenCell(cell)
  breakLines(root)
  // What a new line cut off the end stands behind the root.
  return page.body
}

/** The same node in the name of an author, whatever names it had. */
const signed = (node: Node, author?: Author): Node => {
  // Code has no marks, so it has no author.
  if (node.type === schema.nodes.code_block) return node
  if (!node.isInline) return node.copy(Fragment.from(node.children.map((one) => signed(one, author))))
  const marks = node.marks.filter((mark) => mark.type !== schema.marks.by)
  return node.mark(author ? by(author).addToSet(marks) : marks)
}
/** HTML as a document, in the name of an author. */
export const contentOfHtml = (html: string, author?: Author) =>
  signed(Reader.fromSchema(schema).parse(tidyHtml(html)), author)

const signs: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }
const escape = (text: string) => text.replace(/[&<>"]/g, (sign) => signs[sign]!)

/** Which mark stands around which. */
const looks: [name: string, tag: string][] = [
  ["link", "a"],
  ["bold", "strong"],
  ["italic", "em"],
  ["code", "code"],
]
/** Words with their marks around them. Neighbours that share a mark share its tag. */
function wordsOf(all: readonly Node[], [look, ...rest] = looks): string {
  if (!look)
    return all
      .map((one) => {
        const { id, name } = one.attrs as { id: string; name: string }
        return one.isText ? escape(one.text!) : `<span data-mention="${escape(id)}">@${escape(name)}</span>`
      })
      .join("")
  const runs: { mark?: Mark; nodes: Node[] }[] = []
  for (const one of all) {
    const mark = one.marks.find((mark) => mark.type.name === look[0])
    const last = runs.at(-1)
    if (last && (last.mark === mark || (mark && last.mark?.eq(mark)))) last.nodes.push(one)
    else runs.push({ mark, nodes: [one] })
  }
  return runs
    .map(({ mark, nodes }) => {
      const inside = wordsOf(nodes, rest)
      if (!mark) return inside
      const href = look[0] === "link" ? ` href="${escape(safeLink(mark.attrs.href as string) ?? "")}"` : ""
      return `<${look[1]}${href}>${inside}</${look[1]}>`
    })
    .join("")
}
const { heading, code_block, line, blockquote, bullet_list, ordered_list, list_item, table } = schema.nodes
/** A tag around parts, each on lines of its own. */
const around = (open: string, inside: string[]) => [
  `<${open}>`,
  ...inside.map((one) => `  ${one}`),
  `</${open.split(" ")[0]}>`,
]
/** The lines of a node. The code in it is one entry, so that nothing moves in it. */
function linesOf(node: Node): string[] {
  const words = () => wordsOf(node.children)
  const inside = () => node.children.flatMap(linesOf)
  if (node.type === heading) return [`<h${node.attrs.level}>${words()}</h${node.attrs.level}>`]
  if (node.type === code_block) {
    const language = node.attrs.language ? ` class="language-${escape(node.attrs.language as string)}"` : ""
    return [`<pre><code${language}>${escape(node.textContent)}</code></pre>`]
  }
  if (node.type === line) return ["<hr>"]
  if (node.type === blockquote) return around("blockquote", inside())
  if (node.type === bullet_list) return around("ul", inside())
  if (node.type === ordered_list)
    return around(node.attrs.order === 1 ? "ol" : `ol start="${node.attrs.order}"`, inside())
  if (node.type === list_item) {
    const [first, ...rest] = node.children
    const text = wordsOf(first!.children)
    return rest.length ? around("li", [text, ...rest.flatMap(linesOf)]) : [`<li>${text}</li>`]
  }
  if (node.type === table) {
    const rows = node.children.map((row) =>
      around(
        "tr",
        row.children.map((cell) => {
          const tag = cell.attrs.head ? "th" : "td"
          return `<${tag}>${wordsOf(cell.children)}</${tag}>`
        }),
      ),
    )
    const isHead = node.firstChild!.children.every((cell) => cell.attrs.head as boolean)
    const [head, body] = isHead ? [rows[0]!, rows.slice(1)] : [[], rows]
    return around("table", [
      ...(isHead ? around("thead", head) : []),
      ...(body.length ? around("tbody", body.flat()) : []),
    ])
  }
  return [`<p>${words()}</p>`]
}
/** The text as clean HTML, for a page, a mail or a store. It does not say who wrote it. */
export function htmlOf(document: EditorDocument): string {
  const doc = schema.nodeFromJSON(document)
  return doc.childCount === 1 && doc.firstChild!.isTextblock && doc.textContent === "" && !doc.firstChild!.childCount
    ? ""
    : doc.children.flatMap(linesOf).join("\n")
}
