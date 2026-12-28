import { Fragment, type Node, Slice } from "prosemirror-model"
import { Plugin } from "prosemirror-state"
import { markdownOf, nodesOf } from "./document"
import { type EditorDocument, schema } from "./document-schema"
import { tidyHtml } from "./document-html"
import { blocksOf, safeLink } from "./markdown"

/** Whether a plain text says more when it is read as Markdown. */
const isMarkdown = (text: string) =>
  blocksOf(text).some(
    (block) =>
      block.type !== "paragraph" || block.text.some(({ bold, italic, code, href }) => bold || italic || code || href),
  )
/** The only paragraph, heading or cell that something is in. */
function onlyBlock(content: Fragment): Node | undefined {
  const only = content.childCount === 1 ? content.firstChild! : undefined
  return only?.isTextblock ? only : only && onlyBlock(only.content)
}

/** What comes from elsewhere fits in, and what is copied can be used elsewhere. */
export const paste = new Plugin({
  props: {
    transformPastedHTML: (html) => (html.includes("data-pm-slice") ? html : tidyHtml(html).innerHTML),
    // With Shift held, a text comes in as it stands.
    clipboardTextParser(text, _, isPlain) {
      // ProseMirror goes on by itself when there is nothing.
      if (isPlain || !isMarkdown(text)) return undefined as unknown as Slice
      const nodes = nodesOf(text)
      const open = (node?: Node) => (node?.type === schema.nodes.paragraph ? 1 : 0)
      return new Slice(Fragment.from(nodes), open(nodes[0]), open(nodes.at(-1)))
    },
    // Some words are copied as they read, and more than one paragraph as Markdown.
    clipboardTextSerializer({ content }) {
      const only = onlyBlock(content)
      return only
        ? only.textBetween(0, only.content.size)
        : markdownOf(schema.node("doc", null, content).toJSON() as EditorDocument)
    },
    handlePaste(view, event) {
      const text = event.clipboardData?.getData("text/plain").trim()
      if (!text) return false
      // A code editor sends its colors along, and they hide that the text is Markdown.
      if (event.clipboardData!.types.includes("vscode-editor-data")) return view.pasteText(text, event)
      const { from, to, empty, $from, $to } = view.state.selection
      const href = /^https?:\/\/\S+$/.test(text) && safeLink(text)
      if (!href || empty || !$from.sameParent($to) || !$from.parent.type.allowsMarkType(schema.marks.link!))
        return false
      view.dispatch(view.state.tr.addMark(from, to, schema.mark("link", { href })))
      return true
    },
  },
})
