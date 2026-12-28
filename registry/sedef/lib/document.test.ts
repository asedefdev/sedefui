import { Transform } from "prosemirror-transform"
import { EditorState } from "prosemirror-state"
import { expect, test } from "vitest"
import { turnInto, versionsOf } from "./document-authors"
import { documentOf, markdownOf, nodeOf } from "./document"
import { by, schema } from "./document-schema"
import { live, offers, tell } from "./editor-plugins"
import { apply, find, offerOf, sentenceAt, sentencesOf } from "./document-sentences"

const text = `# Returns

You can send it back within **30 days**. It must be *unused* and [in its box](/box).

1. Open your order.
2. Pack it:
   - glass twice
   - the rest once

> Keep the \`code\`.

| Question | Asked |
| --- | --- |
| Who pays? | 14 |

---

\`\`\`html
<a href="/returns">
  Returns
</a>
\`\`\``
const stateOf = (markdown: string, author?: { who: string; ok?: string }) =>
  EditorState.create({
    doc: nodeOf(markdown, author),
    plugins: live("me", { onUndo: () => false, onMove: () => false }),
  })
const words = (state: EditorState) => state.doc.textBetween(0, state.doc.content.size, "\n")

test("Markdown comes back as it went in", () => {
  expect(markdownOf(documentOf(text))).toBe(text)
  expect(
    markdownOf(
      JSON.parse(JSON.stringify(documentOf(text, { who: "writer", ok: "ada" }))) as ReturnType<typeof documentOf>,
    ),
  ).toBe(text)
  expect(markdownOf(documentOf(""))).toBe("")
})
test("signs that people typed stay signs", () => {
  for (const typed of [
    "1. No list",
    "# No heading",
    "- No point",
    "2 * 3 * 4",
    "a_b_c and _d_",
    "[no](link)",
    "`no code`",
  ]) {
    const document = schema
      .node("doc", null, [schema.node("paragraph", null, [schema.text(typed)])])
      .toJSON() as ReturnType<typeof documentOf>
    expect(nodeOf(markdownOf(document)).toJSON(), typed).toEqual(document)
  }
})
test("a link in a stored text cannot run anything", () => {
  const spec = schema.marks.link!.spec.toDOM!(schema.mark("link", { href: "javascript:alert(1)" }), true)
  expect(spec).toEqual(["a", { href: "" }, 0])
})
test("versions know who wrote which sentence, and what was new", () => {
  const versions = versionsOf([
    { who: "ada", text: "It takes 30 days. Write to us." },
    { who: "writer", ok: "ada", text: "It takes 30 days. Open your order in your account." },
    { who: "me", text: "It takes 30 days. Open your order in your account. We help." },
  ])
  const doc = nodeOf(versions[2]!.document)
  expect(sentencesOf(doc).map(({ who, ok }) => [who, ok])).toEqual([
    ["ada", undefined],
    ["writer", "ada"],
    ["me", undefined],
  ])
  expect(versions.map(({ fresh }) => fresh!.map(({ from, to }) => doc.textBetween(from, to)))).toEqual([
    [],
    ["Open your order in your account."],
    ["We help."],
  ])
})
test("a sentence is found around a place, numbers do not end it", () => {
  const doc = nodeOf("It costs 3.50 today. And tomorrow?")
  expect(sentenceAt(doc, 14)?.text).toBe("It costs 3.50 today.")
  expect(sentenceAt(doc, 30)?.text).toBe("And tomorrow?")
  expect(sentenceAt(nodeOf(""), 1)).toBeUndefined()
})
test("somebody who is called counts as their name, and nothing behind them shifts", () => {
  const doc = schema.node("doc", null, [
    schema.node("paragraph", null, [
      schema.text("Ask "),
      schema.nodes.mention!.create({ id: "ada", name: "Ada Lovelace" }),
      schema.text(" first. It takes 30 days."),
    ]),
  ])
  const place = find(doc, "It takes 30 days.")!
  expect(doc.textBetween(place.from, place.to)).toBe("It takes 30 days.")
  expect(find(doc, "Ask @Ada Lovelace first.")).toEqual({ from: 1, to: 13 })
  const offer = offerOf(doc, { id: "1", old: "It takes 30 days.", new: "It takes 14 days.", why: "" })!
  expect(doc.textBetween(offer.ops[0]!.from, offer.ops[0]!.to)).toBe("30 ")
})
test("of two sentences that are the same, the closer one is meant", () =>
  expect(find(nodeOf("Same.\n\nSame."), "Same.", 9)).toEqual({ from: 8, to: 13 }))

const suggestion = { id: "1", by: "writer", old: "It takes 30 days.", new: "It takes 14 days.", why: "" }
test("an accepted suggestion belongs to the agent, with the name of who approved it, and keeps the looks", () => {
  const state = stateOf("It takes **30 days**. Fine.")
  const next = state.apply(
    apply(state.tr, offerOf(state.doc, suggestion)!.ops, { who: "writer", ok: "me" }).setMeta("signed", true),
  )
  expect(markdownOf(next.doc.toJSON() as ReturnType<typeof documentOf>)).toBe("It takes **14 days**. Fine.")
  expect(next.doc.rangeHasMark(10, 12, by({ who: "writer", ok: "me" }))).toBe(true)
})
test("a suggestion keeps to its words while people write around it, and is gone once they are rewritten", () => {
  let state = stateOf("It takes 30 days. Fine.")
  state = state.apply(tell(state.tr, { add: [offerOf(state.doc, suggestion)!] }))
  state = state.apply(state.tr.insertText("Good news: ", 1))
  const [offer] = offers.getState(state)!.items
  expect(state.doc.textBetween(offer!.ops[0]!.from, offer!.ops[0]!.to)).toBe("30 ")
  state = state.apply(state.tr.insertText("20", offer!.ops[0]!.from, offer!.ops[0]!.to - 1))
  expect(offers.getState(state)!.items).toEqual([])
})
test("what is typed is mine, also between words of an agent", () => {
  const state = stateOf("One two.", { who: "writer" })
  const next = state.apply(state.tr.insertText("and a half ", 5))
  expect(words(next)).toBe("One and a half two.")
  const found: string[] = []
  next.doc.descendants((node) => {
    if (node.isText) found.push(`${node.marks[0]!.attrs.who}: ${node.text}`)
  })
  expect(found).toEqual(["writer: One ", "me: and a half ", "writer: two."])
})
test("pasted words keep their author", () => {
  const state = stateOf("One.")
  const next = state.apply(state.tr.insert(5, schema.text(" Two.", [by({ who: "writer" })])).setMeta("paste", true))
  expect(next.doc.rangeHasMark(6, 9, by({ who: "writer" }))).toBe(true)
})
test("no change leaves a table with rows of different lengths", () => {
  const state = stateOf("| a | b |\n| --- | --- |\n| 1 | 2 |")
  const table = state.doc.firstChild!
  expect(
    state.applyTransaction(state.tr.delete(2, 2 + table.firstChild!.firstChild!.nodeSize)).transactions,
  ).toHaveLength(0)
  expect(state.applyTransaction(state.tr.insertText("x", 3)).transactions.length).toBeGreaterThan(0)
})

test("a text turns into any other one, and what is the same stays untouched", () => {
  const texts = [
    "",
    "aa",
    "aaa",
    "# aa",
    "aa\n\naa",
    "aa\n\naa\n\naa",
    "- aa\n- aa",
    "- aa\n- aa\n- aa",
    "- aa\n  - aa\n- aa",
    "1. aa\n2. aa",
    "> - aa\n>\n> aa",
    "**aa** aa",
    "| aa | aa |\n| --- | --- |\n| aa | aa |",
    "| aa | aa |\n| --- | --- |\n| aa | aa |\n| aa | aa |",
    "```\naa\n```\n\n---\n\naa",
  ].map((text) => nodeOf(text))
  for (const from of texts)
    for (const to of texts) {
      const transform = new Transform(from)
      turnInto(transform, to)
      transform.doc.check()
      expect(transform.doc.eq(to), `${from} to ${to}`).toBe(true)
    }
  const transform = new Transform(nodeOf("One.\n\nTwo.\n\nThree."))
  turnInto(transform, nodeOf("One.\n\nTwice.\n\nThree."))
  expect(transform.steps).toEqual([expect.objectContaining({ from: 9, to: 10 })])
})
