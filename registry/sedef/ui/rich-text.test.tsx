import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { RichText } from "./rich-text"

const answer = `Üç yerde takılırlar. **En önemlisi süre**, [koşullar](/terms) 14 gün diyor.

## Sorular

| Soru | Kasım |
| --- | --- |
| Kargo kimden? | 14 |

1. Siparişi aç
2. Kodu yaz

\`\`\`html
<a href="/iade">İade</a>
\`\`\`
`
const arabic =
  "قرأت الصفحة. **أهمها المدة**، الصفحة تقول ٣٠ يومًا والشروط ١٤.\n\n## الأسئلة\n\n| السؤال | نوفمبر |\n| --- | --- |\n| من يدفع أجرة الشحن؟ | ١٤ |\n\n1. افتح الطلب\n2. اكتب الرمز على العلبة\n"
const show = (text: string, busy = false, dir?: "rtl") => (
  <div dir={dir} className="w-96 bg-card p-4">
    <RichText text={text} busy={busy} copyLabel="Kopyala" heading={3} />
  </div>
)
const root = () => document.querySelector<HTMLElement>("[data-slot=rich-text]")!
const light = () => document.querySelector<HTMLElement>("[data-slot=rich-text-line]")!

test("shows what the marks mean, below the heading of the page around it", async () => {
  await render(show(answer))
  await expect.element(page.getByRole("heading", { level: 3, name: "Sorular" })).toBeVisible()
  await expect.element(page.getByRole("columnheader", { name: "Kasım" })).toBeVisible()
  expect(page.getByRole("listitem").elements()).toHaveLength(2)
  expect(page.getByRole("link", { name: "koşullar" }).element().getAttribute("href")).toBe("/terms")
  expect(root().textContent).not.toMatch(/\*\*|```|\| ---/)
})
test("runs nothing that the text brings along", async () => {
  await render(
    show(`<img src=x onerror="window.hit = 1"> [bas](javascript:alert(1)) ![resim](https://example.com/a.png)`),
  )
  expect(document.querySelector("[data-slot=rich-text] img")).toBeNull()
  expect(
    page
      .getByRole("link")
      .elements()
      .map((one) => one.getAttribute("href")),
  ).toEqual(["https://example.com/a.png"])
})
test.each([undefined, "rtl"] as const)(
  "no word moves while the rest is written, and light stays with the last line, dir=%s",
  async (dir) => {
    const answered = dir ? arabic : answer
    const screen = await render(show("", true, dir))
    let before: string[] = []
    for (let end = 0; end <= answered.length; end += 3) {
      await screen.rerender(show(answered.slice(0, end), true, dir))
      const origin = root().getBoundingClientRect()
      const words = [...document.querySelectorAll("[data-word]")].map((one) => {
        const box = one.getBoundingClientRect()
        return `${one.matches("pre *") ? "code" : one.textContent} ${Math.round(dir ? origin.right - box.right : box.left - origin.left)} ${Math.round(box.top - origin.top)}`
      })
      expect(words.slice(0, before.length)).toEqual(before)
      before = words
    }
    await settle()
    const [line, last] = [
      light().getBoundingClientRect(),
      [...document.querySelectorAll("[data-word]")].at(-1)!.getBoundingClientRect(),
    ]
    expect(line.top).toBeLessThanOrEqual(last.top)
    expect(line.bottom).toBeGreaterThanOrEqual(last.bottom)
    expect(line.left).toBeGreaterThanOrEqual(root().getBoundingClientRect().left - 7)
    await screen.rerender(show(answered, false, dir))
    await expect.poll(() => getComputedStyle(light()).opacity).toBe("0")
    expect(root().hasAttribute("aria-busy")).toBe(false)
  },
)
test("the light of a table row stays inside the table", async () => {
  await render(show(answer.slice(0, answer.indexOf("| 14")), true))
  await settle()
  const [line, table] = [light().getBoundingClientRect(), page.getByRole("table").element().getBoundingClientRect()]
  expect(line.left).toBeGreaterThanOrEqual(table.left)
  expect(line.right).toBeLessThanOrEqual(table.right)
})
test("the light stays with its line in another density, and where everything is drawn smaller", async () => {
  await render(
    <div data-density="standard" style={{ transform: "scale(0.7)" }} className="text-sm" id="stage">
      {show(answer.slice(0, 60), true)}
    </div>,
  )
  document.getElementById("stage")!.dataset.density = "comfortable"
  await new Promise((resolve) => setTimeout(resolve, 60))
  await settle()
  const [line, last] = [
    light().getBoundingClientRect(),
    [...document.querySelectorAll("[data-word]")].at(-1)!.getBoundingClientRect(),
  ]
  // Less than a pixel cannot be seen, and how letters are rounded differs between systems.
  expect(Math.abs(line.top - (last.top - 1.4))).toBeLessThan(1)
  expect(Math.abs(line.right - (last.right + 4.2))).toBeLessThan(1)
})
test("copies the code and nothing else", async () => {
  const write = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue()
  await render(show(answer))
  await userEvent.click(page.getByRole("button", { name: "Kopyala" }))
  expect(write).toHaveBeenCalledWith(`<a href="/iade">İade</a>`)
})
test("a line of code that grows too long keeps its distance from the edge, and fades where it goes on", async () => {
  const code = (long: number) => `\`\`\`\nconst total = ${"1 + ".repeat(long)}1\n\`\`\``
  // A column of a grid grows with what cannot shrink.
  const inGrid = (long: number) => (
    <div className="grid w-96">
      <div className="bg-card p-4">
        <RichText text={code(long)} copyLabel="Kopyala" />
      </div>
    </div>
  )
  const { rerender } = await render(inGrid(2))
  const line = document.querySelector<HTMLElement>("pre code")!
  const fades = () => ["--before", "--after"].map((side) => line.style.getPropertyValue(side))
  await expect.poll(fades).toEqual(["0px", "0px"])
  await rerender(inGrid(60))
  await expect.poll(fades).toEqual(["0px", "32px"])
  expect(line.closest(".grid.w-96")!.scrollWidth).toBe(384)
  const [own, box] = [line, line.parentElement!].map((one) => one.getBoundingClientRect())
  expect(Math.min(own!.left - box!.left, box!.right - own!.right)).toBeGreaterThan(8)
  line.scrollLeft = line.scrollWidth
  await expect.poll(fades).toEqual(["32px", "0px"])
})
test.each(["light", "dark"] as const)("is accessible in %s", async (theme) => {
  setTheme(theme)
  const { container } = await render(show(answer))
  await settle()
  await expectNoAxeViolations(container)
})

const people = [
  { id: "d1", name: "Deniz Kaya", href: "#d1" },
  { id: "d2", name: "Deniz Kaya", href: "#d2" },
  { id: "l", name: "Ledger" },
]

test("a name that is called becomes a chip, and code, links and addresses are left alone", async () => {
  const text = "**@Deniz Kaya** ask @Ledger, not @Nobody. `@Ledger` [@Ledger](/x) a@Ledger.example\n\n- @Ledger again"
  await render(<RichText text={text} copyLabel="Copy" mentions={people} called={["d2", "l", "l"]} />)
  const chips = [...document.querySelectorAll("[data-slot=mention]")]
  expect(chips.map((one) => one.getAttribute("href"))).toEqual(["#d2", null, null])
  expect(document.querySelector("code")!.textContent).toBe("@Ledger")
  await expect.element(page.getByRole("link", { name: "@Ledger" })).toHaveAttribute("href", "/x")
})

test("a name that is only half there while the text comes in does not flash", async () => {
  const { rerender } = await render(<RichText text="Ask @Led" busy copyLabel="Copy" mentions={people} />)
  expect(document.body.textContent).not.toContain("@Led")
  await rerender(<RichText text="Ask @Ledger now" copyLabel="Copy" mentions={people} />)
  expect(document.querySelectorAll("[data-slot=mention]")).toHaveLength(1)
})

test("the app draws a link and a name itself", async () => {
  await render(
    <RichText
      text="[terms](/terms) and [out](https://x.example), @Ledger"
      copyLabel="Copy"
      mentions={people}
      renderLink={({ href, children }) => (href.startsWith("/") ? <a href={`/app${href}`}>{children}</a> : undefined)}
      renderMention={(person, name) => <b data-id={person.id}>{name}</b>}
    />,
  )
  await expect.element(page.getByRole("link", { name: "terms" })).toHaveAttribute("href", "/app/terms")
  await expect.element(page.getByRole("link", { name: /out/ })).toHaveAttribute("href", "https://x.example")
  expect(document.querySelector("[data-id=l]")!.textContent).toBe("Ledger")
})
