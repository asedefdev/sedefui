import { expect, test } from "vitest"
import { rewrite } from "./document-authors"
import { documentOf, markdownOf, nodeOf } from "./document"
import { schema } from "./document-schema"
import { htmlOf } from "./document-html"
import { sentencesOf } from "./document-sentences"

const markdown = `# Returns

Send it back within **30 *whole* days** & [ask us](/help?a=1&b=2). Tags like \`<br>\` are "text".

1. Open your order.
2. Pack it:
   - glass twice
   - the rest once

> Keep the box.
>
> \`\`\`ts
> if (a < b) {
>   go()
> }
> \`\`\`

| Question | Days |
| --- | --- |
| Who pays? | 14 |

---`
const html = `<h1>Returns</h1>
<p>Send it back within <strong>30 <em>whole</em> days</strong> &amp; <a href="/help?a=1&amp;b=2">ask us</a>. Tags like <code>&lt;br&gt;</code> are &quot;text&quot;.</p>
<ol>
  <li>Open your order.</li>
  <li>
    Pack it:
    <ul>
      <li>glass twice</li>
      <li>the rest once</li>
    </ul>
  </li>
</ol>
<blockquote>
  <p>Keep the box.</p>
  <pre><code class="language-ts">if (a &lt; b) {
  go()
}</code></pre>
</blockquote>
<table>
  <thead>
    <tr>
      <th>Question</th>
      <th>Days</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Who pays?</td>
      <td>14</td>
    </tr>
  </tbody>
</table>
<hr>`
const read = (html: string) => markdownOf(documentOf({ html }))

test("a text is written as clean HTML, and comes back as it was", () => {
  expect(htmlOf(documentOf(markdown, { who: "ada" }))).toBe(html)
  expect(documentOf({ html })).toEqual(documentOf(markdown))
  expect(documentOf({ html }, { who: "ada" })).toEqual(documentOf(markdown, { who: "ada" }))
  expect([htmlOf(documentOf("")), read("")]).toEqual(["", ""])
})
test("what other programs write around a text is left out", () => {
  // Google Docs
  expect(
    read(
      `<meta charset="utf-8"><b style="font-weight:normal;" id="docs-internal-guid-1"><p dir="ltr"><span style="font-weight:700;font-style:normal">Bold</span><span style="font-weight:400"> and </span><span style="font-weight:400;font-style:italic">italic</span></p><br /><ul><li dir="ltr"><p role="presentation"><span>One</span></p></li></ul></b>`,
    ),
  ).toBe("**Bold** and *italic*\n\n- One")
  // Word
  expect(
    read(
      `<html><head><style>p {color: red}</style></head><body><!--StartFragment--><p class="MsoNormal"><b>Terms<o:p></o:p></b></p><table><tr><td><p>Days</p></td><td><p>14</p><p>or 30</p></td></tr></table><!--EndFragment--></body></html>`,
    ).replace(/ +/g, " "),
  ).toBe("**Terms**\n\n| Days | 14 or 30 |\n| --- | --- |")
  // A mail
  expect(
    read(
      `<table><tr><td><table><tr><td><div>Hello Ada,</div><div><br></div><div>it is sent.<br>Bye</div></td></tr></table></td></tr></table>`,
    ).replace(/\s+/g, " "),
  ).toContain("Hello Ada, it is sent. Bye")
})
test("a new line begins a new paragraph and takes its look along", () => {
  expect(read("<p>One <b>two<br>three</b> four<br></p>")).toBe("One **two**\n\n**three** four")
  expect(read("<ul><li>One<br>two</li></ul>")).toBe("- One\n  two")
  expect(read("<pre>one<br>two</pre>")).toBe("```\none\ntwo\n```")
})
test("every row of a table gets as many cells", () => {
  expect(
    read(
      `<table><caption>Prices</caption><tr><th colspan="2">Size</th><th>Price</th></tr><tr><td rowspan="2">S</td><td>10</td><td>5</td></tr><tr><td>20</td><td>9</td></tr><tr><td>L</td></tr></table>`,
    ),
  ).toBe("Prices\n\n| Size |  | Price |\n| --- | --- | --- |\n| S | 10 | 5 |\n|  | 20 | 9 |\n| L |  |  |")
  // Nothing of this size is ever built.
  expect(
    nodeOf({ html: `<table><tr><td colspan="1000" rowspan="60000">x</td></tr></table>` }).firstChild!.childCount,
  ).toBe(1)
})
test("nothing in it is run or loaded, and nobody signs for somebody else", () => {
  const bad = `<p onclick="go()"><a href="javascript:go()">a</a><img src="https://x.dev/a.png" alt="picture" onerror="go()"><img src="https://x.dev/track.gif"><img src="data:image/png;base64,AA" alt="drawn"></p><script>go()</script><iframe src="https://x.dev"></iframe><p><span data-by="ada" data-ok="tom">mine</span></p>`
  expect(read(bad)).toBe("a[picture](https://x.dev/a.png)drawn\n\nmine")
  expect(JSON.stringify(documentOf({ html: bad }))).not.toContain("ada")
  expect(
    htmlOf({
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [{ type: "text", text: "a", marks: [{ type: "link", attrs: { href: "javascript:go()" } }] }],
        },
      ],
    }),
  ).toBe(`<p><a href="">a</a></p>`)
})
test("whoever is called is known again in a changed source", () => {
  const before = schema.node("doc", null, [
    schema.node("paragraph", null, [
      schema.text("Ask "),
      schema.node("mention", { id: "a1", name: "Ada Lovelace" }),
      schema.text(" first."),
    ]),
  ])
  const document = before.toJSON() as ReturnType<typeof documentOf>
  expect(htmlOf(document)).toBe(`<p>Ask <span data-mention="a1">@Ada Lovelace</span> first.</p>`)
  for (const content of [markdownOf(document), { html: htmlOf(document) }]) {
    const same = rewrite(before, content, { who: "tom" })
    expect(same.eq(before)).toBe(true)
  }
  const after = rewrite(before, "Ask @Ada Lovelace first. Then go.", { who: "tom" })
  expect(after.firstChild!.child(1).attrs).toEqual({ id: "a1", name: "Ada Lovelace" })
  expect(sentencesOf(after)).toEqual([expect.objectContaining({ who: "tom" })])
})
