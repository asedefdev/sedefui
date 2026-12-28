import { Schema } from "prosemirror-model"
import { addListNodes } from "prosemirror-schema-list"
import { safeLink } from "./markdown"

/** A text as the editor keeps it: plain JSON that says who wrote which words. Store it as it is. */
export interface EditorDocument {
  type: "doc"
  content?: unknown[]
}
/** Who wrote some words, and which person said that they may stay. Both are ids. */
export interface Author {
  who: string
  ok?: string
}
/** Two positions in a document. */
export interface Place {
  from: number
  to: number
}

const base = new Schema({
  nodes: {
    doc: { content: "block+" },
    paragraph: { group: "block", content: "inline*", parseDOM: [{ tag: "p" }], toDOM: () => ["p", 0] },
    /** The page around the text has the first heading, so the highest one in here is an h2. */
    heading: {
      group: "block",
      content: "inline*",
      defining: true,
      attrs: { level: { default: 2 } },
      parseDOM: [
        { tag: "[data-level]", getAttrs: (element) => ({ level: Math.min(3, Number(element.dataset.level) || 2) }) },
        ...[1, 2, 3, 4, 5, 6].map((level) => ({ tag: `h${level}`, attrs: { level: Math.min(3, level) } })),
      ],
      toDOM: (node) => [`h${(node.attrs.level as number) + 1}`, { "data-level": node.attrs.level as number }, 0],
    },
    code_block: {
      group: "block",
      content: "text*",
      marks: "",
      code: true,
      defining: true,
      attrs: { language: { default: "" } },
      parseDOM: [
        {
          tag: "pre",
          preserveWhitespace: "full",
          getAttrs: (element) => ({
            language: /\blanguage-(\S+)/.exec(element.querySelector("code")?.className ?? "")?.[1] ?? "",
          }),
        },
      ],
      toDOM: () => ["pre", { dir: "ltr" }, ["code", 0]],
    },
    blockquote: {
      group: "block",
      content: "block+",
      defining: true,
      parseDOM: [{ tag: "blockquote" }],
      toDOM: () => ["blockquote", 0],
    },
    line: { group: "block", parseDOM: [{ tag: "hr" }], toDOM: () => ["hr"] },
    table: {
      group: "block",
      content: "row+",
      isolating: true,
      parseDOM: [{ tag: "table" }],
      toDOM: () => ["table", ["tbody", 0]],
    },
    row: { content: "cell+", parseDOM: [{ tag: "tr" }], toDOM: () => ["tr", 0] },
    cell: {
      content: "inline*",
      isolating: true,
      attrs: { head: { default: false } },
      parseDOM: [{ tag: "td" }, { tag: "th", attrs: { head: true } }],
      toDOM: (node) => [node.attrs.head ? "th" : "td", 0],
    },
    /** Somebody who is called with an @. */
    mention: {
      group: "inline",
      inline: true,
      atom: true,
      attrs: { id: { default: "" }, name: {} },
      leafText: (node) => `@${node.attrs.name}`,
      parseDOM: [
        {
          tag: "span[data-mention]",
          getAttrs: (element) => ({ id: element.dataset.mention, name: element.textContent.replace(/^@/, "") }),
        },
      ],
      toDOM: (node) => [
        "span",
        { class: "rounded-sm bg-bed px-1 py-0.5 font-medium", "data-mention": node.attrs.id as string },
        node.attrs.name as string,
      ],
    },
    text: { group: "inline" },
  },
  marks: {
    bold: {
      parseDOM: [
        // Google Docs puts a whole text into a <b> that is not bold.
        ...["strong", "b"].map((tag) => ({
          tag,
          getAttrs: (element: HTMLElement) => (/^(normal|[1-5]00)$/.test(element.style.fontWeight) ? false : null),
        })),
        { style: "font-weight", getAttrs: (weight) => (/^(bold(er)?|[6-9]00)$/.test(weight) ? null : false) },
      ],
      toDOM: () => ["strong", 0],
    },
    italic: {
      parseDOM: [{ tag: "em" }, { tag: "i" }, { style: "font-style=italic" }],
      toDOM: () => ["em", 0],
    },
    code: { parseDOM: [{ tag: "code" }], toDOM: () => ["code", 0] },
    link: {
      attrs: { href: {} },
      inclusive: false,
      parseDOM: [
        {
          tag: "a[href]",
          getAttrs: (element) => {
            const href = safeLink(element.getAttribute("href")!)
            return href ? { href } : false
          },
        },
      ],
      toDOM: (mark) => ["a", { href: safeLink(mark.attrs.href as string) ?? "" }, 0],
    },
    by: {
      attrs: { who: {}, ok: { default: null } },
      parseDOM: [
        { tag: "span[data-by]", getAttrs: (element) => ({ who: element.dataset.by, ok: element.dataset.ok ?? null }) },
      ],
      toDOM: (mark) => [
        "span",
        { "data-by": mark.attrs.who as string, ...(mark.attrs.ok && { "data-ok": mark.attrs.ok as string }) },
        0,
      ],
    },
  },
})
/** What a text may hold: that of Markdown, with lists, and with who wrote each word. */
export const schema = new Schema({
  nodes: addListNodes(base.spec.nodes, "paragraph block*", "block"),
  marks: base.spec.marks,
})
/** The mark that says who wrote a word. */
export const by = ({ who, ok }: Author) => schema.marks.by!.create({ who, ok: ok ?? null })
