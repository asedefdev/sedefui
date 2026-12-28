import type { Mark, Node } from "prosemirror-model"
import { type Author, by, type EditorDocument, schema } from "./document-schema"
import { contentOfHtml } from "./document-html"
import { type Block, blocksOf, type Piece } from "./markdown"

/** A text as it can be given to the editor: Markdown, HTML, or what the editor gave before. */
export type EditorContent = string | { html: string } | EditorDocument

const {
  paragraph,
  heading,
  code_block,
  blockquote,
  line,
  table,
  row,
  cell,
  bullet_list,
  ordered_list,
  list_item,
  mention,
} = schema.nodes as Record<string, NonNullable<(typeof schema.nodes)[string]>>

/** Markdown as nodes of a document, in the name of an author. */
function nodesOfMarkdown(markdown: string, author?: Author): Node[] {
  const text = (all: Piece[]) =>
    all.map((one) =>
      schema.text(
        one.text,
        [
          author && by(author),
          one.bold && schema.mark("bold"),
          one.italic && schema.mark("italic"),
          one.code && schema.mark("code"),
          one.href && schema.mark("link", { href: one.href }),
        ].filter((one): one is Mark => Boolean(one)),
      ),
    )
  const node = (block: Block): Node => {
    if (block.type === "heading") return heading!.create({ level: block.level }, text(block.text))
    if (block.type === "paragraph") return paragraph!.create(null, text(block.text))
    if (block.type === "code")
      return code_block!.create({ language: block.language }, block.text ? schema.text(block.text) : null)
    if (block.type === "quote")
      return blockquote!.create(null, block.blocks.length ? block.blocks.map(node) : paragraph!.create())
    if (block.type === "line") return line!.create()
    if (block.type === "list")
      return (block.ordered ? ordered_list! : bullet_list!).create(
        block.ordered ? { order: block.start } : null,
        block.items.map((item) =>
          list_item!.create(null, [paragraph!.create(null, text(item.text)), ...item.blocks.map(node)]),
        ),
      )
    return table!.create(null, [
      row!.create(
        null,
        block.head.map((one) => cell!.create({ head: true }, text(one))),
      ),
      ...block.rows.map((cells) =>
        row!.create(
          null,
          cells.map((one) => cell!.create(null, text(one))),
        ),
      ),
    ])
  }
  const all = blocksOf(markdown).map(node)
  return all.length ? all : [paragraph!.create()]
}
/** A text as nodes of a document, in the name of an author. What the editor gave before names its own. */
export function nodesOf(content: EditorContent, author?: Author): readonly Node[] {
  if (typeof content === "string") return nodesOfMarkdown(content, author)
  return ("html" in content ? contentOfHtml(content.html, author) : schema.nodeFromJSON(content)).children
}
/** A text as a document of the editor. */
export const nodeOf = (content: EditorContent, author?: Author): Node =>
  schema.node("doc", null, nodesOf(content, author))
/** A document from Markdown or HTML, in which one author wrote everything. HTML needs a browser to be read. */
export const documentOf = (content: string | { html: string }, author?: Author) =>
  nodeOf(content, author).toJSON() as EditorDocument

/** The text as Markdown, for everything that does not need to know who wrote it. */
export function markdownOf(document: EditorDocument): string {
  const words = (node: Node) => {
    // Two authors in one stretch of bold are one stretch here.
    const runs: { text: string; marks: readonly Mark[] }[] = []
    node.forEach((one) => {
      const marks = one.marks.filter((mark) => mark.type !== schema.marks.by)
      const last = runs.at(-1)
      if (one.type === mention) runs.push({ text: `@${one.attrs.name}`, marks: [] })
      else if (last && last.marks.length === marks.length && marks.every((mark) => mark.isInSet(last.marks)))
        last.text += one.text
      else runs.push({ text: one.text!, marks })
    })
    return runs
      .map(({ text, marks }) => {
        const has = (name: string) => marks.find((mark) => mark.type.name === name)
        const [, start, middle, end] = /^(\s*)([^]*?)(\s*)$/.exec(text)! as unknown as [string, string, string, string]
        if (!middle) return text
        let inside = has("code")
          ? `\`${middle}\``
          : middle.replace(/[\\`*[\]]|(?<![\p{L}\p{N}])_|_(?![\p{L}\p{N}])/gu, "\\$&")
        if (has("italic")) inside = `*${inside}*`
        if (has("bold")) inside = `**${inside}**`
        const link = has("link")
        if (link) inside = link.attrs.href === middle ? middle : `[${inside}](${link.attrs.href})`
        return start + inside + end
      })
      .join("")
  }
  const plain = (node: Node) =>
    words(node).replace(/^(#{1,6}\s|[-+>]\s|\d+[.)]\s)/, (sign) =>
      /^\d/.test(sign) ? sign.replace(/([.)])/, "\\$1") : `\\${sign}`,
    )
  const indent = (text: string, by: string) => text.replaceAll(/\n(?=.)/g, `\n${by}`)
  const block = (node: Node): string => {
    if (node.type === heading) return `${"#".repeat(node.attrs.level as number)} ${words(node)}`
    if (node.type === code_block) return `\`\`\`${node.attrs.language}\n${node.textContent}\n\`\`\``
    if (node.type === line) return "---"
    if (node.type === blockquote)
      return blocks(node)
        .split("\n")
        .map((one) => `> ${one}`.trimEnd())
        .join("\n")
    if (node.type === bullet_list || node.type === ordered_list) {
      const items: string[] = []
      node.forEach((one, _, index) => {
        const sign = node.type === ordered_list ? `${(node.attrs.order as number) + index}. ` : "- "
        items.push(sign + indent(blocks(one, "\n"), " ".repeat(Math.max(2, sign.length))))
      })
      return items.join("\n")
    }
    if (node.type === table) {
      const rows: string[] = []
      node.forEach((one, _, index) => {
        const cells: string[] = []
        one.forEach((cell) => cells.push(words(cell).replaceAll("|", "\\|")))
        rows.push(`| ${cells.join(" | ")} |`)
        if (index === 0) rows.push(`| ${cells.map(() => "---").join(" | ")} |`)
      })
      return rows.join("\n")
    }
    return plain(node)
  }
  const blocks = (node: Node, between = "\n\n") => {
    const all: string[] = []
    node.forEach((one) => all.push(block(one)))
    return all.join(between)
  }
  return blocks(schema.nodeFromJSON(document))
}
