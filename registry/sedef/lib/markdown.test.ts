import { expect, test } from "vitest"
import { blocksOf, pieces, readable, safeLink } from "./markdown"

/** Blocks without what they were made from. */
const bare = (text: string) =>
  JSON.parse(JSON.stringify(blocksOf(text), (key, value: unknown) => (key === "raw" ? undefined : value))) as unknown
const words = (text: string) => [{ text }]

test("words carry the marks around them, also in each other", () => {
  expect(pieces("a **b *c* `d`** e")).toEqual([
    { text: "a " },
    { text: "b ", bold: true },
    { text: "c", bold: true, italic: true },
    { text: " ", bold: true },
    { text: "d", bold: true, code: true },
    { text: " e" },
  ])
  expect(pieces('[**Terms** of sale](/terms "x")')).toEqual([
    { text: "Terms", href: "/terms", bold: true },
    { text: " of sale", href: "/terms" },
  ])
  expect(pieces("__çok__ _iyi_ snake_case_name")).toEqual([
    { text: "çok", bold: true },
    { text: " " },
    { text: "iyi", italic: true },
    { text: " snake_case_name" },
  ])
  expect(pieces("2 * 3 * 4, 5\\*6\\*7")).toEqual(words("2 * 3 * 4, 5*6*7"))
})
test("an address is a link, and one that runs something is not", () => {
  expect(pieces("See https://sedef.example/a_b?c=1.")).toEqual([
    { text: "See " },
    { text: "https://sedef.example/a_b?c=1", href: "https://sedef.example/a_b?c=1" },
    { text: "." },
  ])
  expect(pieces("[here](javascript:alert)")).toEqual(words("here"))
  for (const href of [
    "java\tscript:alert(1)",
    " JavaScript:alert(1)",
    "\u0001javascript:x",
    "data:text/html,x",
    "vbscript:x",
  ])
    expect(safeLink(href), href).toBeUndefined()
  for (const href of ["https://a.example", "/a:b", "#a", "a/b", "mailto:a@b.example", "?q=a:b"])
    expect(safeLink(href), href).toBe(href)
})
test("a picture is not loaded, it becomes a link", () =>
  expect(pieces("![A cat](https://a.example/cat.png?you=1)")).toEqual([
    { text: "A cat", href: "https://a.example/cat.png?you=1" },
  ]))

test("lines that belong together are one paragraph", () => {
  expect(bare("# One\nTwo\nthree  \nfour\n\nfive")).toEqual([
    { type: "heading", level: 1, text: words("One") },
    { type: "paragraph", text: words("Two three") },
    { type: "paragraph", text: words("four") },
    { type: "paragraph", text: words("five") },
  ])
})
test("lists hold lists and code, and keep their first number", () => {
  expect(bare("3. a\n   - b\n   - c\n\n4. d\n   ```js\n   x\n   ```\n\nend")).toEqual([
    {
      type: "list",
      ordered: true,
      start: 3,
      items: [
        {
          text: words("a"),
          blocks: [
            {
              type: "list",
              ordered: false,
              start: 1,
              items: [
                { text: words("b"), blocks: [] },
                { text: words("c"), blocks: [] },
              ],
            },
          ],
        },
        { text: words("d"), blocks: [{ type: "code", language: "js", text: "x" }] },
      ],
    },
    { type: "paragraph", text: words("end") },
  ])
  expect(blocksOf("- a\n1. b").map((one) => one.type)).toEqual(["list", "list"])
})
test("a table needs a line under its head, and every row gets as many cells", () => {
  expect(bare("| a | b |\n| --- | ---: |\n| 1 |\n| x \\| y | 2 | 3 |")).toEqual([
    {
      type: "table",
      head: [words("a"), words("b")],
      rows: [
        [words("1"), []],
        [words("x | y"), words("2")],
      ],
    },
  ])
  expect(bare("a | b")).toEqual([{ type: "paragraph", text: words("a | b") }])
})
test("quotes, lines and HTML", () => {
  expect(bare("> a\n> - b\n\n---\n<b>c</b>")).toEqual([
    {
      type: "quote",
      blocks: [
        { type: "paragraph", text: words("a") },
        { type: "list", ordered: false, start: 1, items: [{ text: words("b"), blocks: [] }] },
      ],
    },
    { type: "line" },
    { type: "paragraph", text: words("<b>c</b>") },
  ])
})

const sample = `## Head\n\nSome **bold words *with more* in them** and *slanted ones*, _others_ too, a [link to it](/there) and \`code\`.\n\n| a | b |\n| --- | --- |\n| 1 | 2 |\n\n1. one\n2. two\n   - deep\n\n\`\`\`js\nconst a = 1\nconst b = 2\n\`\`\`\n\nThe end.`
const flat = (text: string) => {
  const all: string[] = []
  JSON.stringify(blocksOf(text), (key, value: unknown) => {
    if (key === "raw") return undefined
    if (key === "text" && typeof value === "string") all.push(value)
    return value
  })
  return all.join(" ").split(/\s+/).filter(Boolean)
}
test("while it is written, only whole words come, and none is taken back", () => {
  let before: string[] = []
  for (let end = 0; end <= sample.length; end++) {
    const shown = flat(readable(sample.slice(0, end)))
    expect(shown.slice(0, before.length), `after ${JSON.stringify(sample.slice(Math.max(0, end - 20), end))}`).toEqual(
      before,
    )
    before = shown
  }
  const all = flat(sample)
  expect(before).toEqual(all.slice(0, before.length))
  expect(all.length - before.length).toBeLessThanOrEqual(1)
})
test("no mark is seen before its other half", () => {
  for (let end = 0; end <= sample.length; end++)
    expect(flat(readable(sample.slice(0, end))).join(" ")).not.toMatch(/[*`[\]|]/)
})
test("a long line does not take long", () => {
  const start = performance.now()
  for (const one of ["*a ", "**a ", "[a", "_a ", "`", "[a](b", "> "]) {
    const long = one.repeat(3000)
    blocksOf(long)
    readable(long)
  }
  expect(performance.now() - start).toBeLessThan(1500)
})

test("two signs hold code with one in it", () => {
  expect(pieces("Run ``a`` now")).toEqual([{ text: "Run " }, { text: "a", code: true }, { text: " now" }])
  expect(pieces("`` `x` ``, ``a`b``")).toEqual([
    { text: "`x`", code: true },
    { text: ", " },
    { text: "a`b", code: true },
  ])
  // Signs that do not close are only signs.
  expect(pieces("a ``b` c")).toEqual(words("a ``b` c"))
  expect(pieces("`**x**` and `[y](z)`")).toEqual([
    { text: "**x**", code: true },
    { text: " and " },
    { text: "[y](z)", code: true },
  ])
})
test("code in two signs is whole while it is written", () => {
  expect(readable("Run ``a b")).toBe("Run ``a``")
  expect(readable("Run ``a`b c")).toBe("Run ``a`b``")
  expect(readable("Run ``a` ")).toBe("Run ``a``")
  expect(readable("Run ``a`` now ")).toBe("Run ``a`` now")
  expect(readable("Run `a b")).toBe("Run `a`")
  expect(readable("Run `` ")).toBe("Run")
})
test("a long text without spaces can be read while it is written", () => {
  const start = performance.now()
  readable(`${"a".repeat(100_000)} and more`)
  readable("[](".repeat(30_000))
  expect(performance.now() - start).toBeLessThan(1000)
})
