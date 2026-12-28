import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import {
  documentOf,
  Editor,
  type EditorHandle,
  type EditorLabels,
  type EditorPerson,
  type EditorProps,
  type EditorSuggestion,
  markdownOf,
} from "./editor"

const people: EditorPerson[] = [
  { id: "bot", name: "Editör", short: "Ed", isAgent: true },
  { id: "elif", name: "Elif", short: "E" },
  { id: "sen", name: "Sen", short: "S" },
]
const labels: EditorLabels = {
  bold: "Kalın",
  italic: "İtalik",
  heading: "Başlık",
  list: "Liste",
  tools: "Seçili metin",
  people: "Kişiler",
  move: "Taşı",
  written: "Agent'ın yazdıkları",
  wrote: (author, approvedBy) => `${author.name} yazdı${approvedBy ? `, ${approvedBy.name} onayladı` : ""}`,
  open: (count) => (count ? `${count} öneri` : "Öneri yok"),
  accepted: "Kabul ettin",
  refused: "Geri çevirdin",
  undo: "Geri al",
  looking: "Bakıyor",
  failed: "Bakamadım",
  suggestions: {
    title: (count) => `${count} öneri`,
    accept: "Kabul et",
    refuse: "Geri çevir",
    previous: "Önceki",
    next: "Sonraki",
    position: (at, count) => `${at} / ${count}`,
    change: (old, next) => `“${old}” yerine “${next}”`,
  },
}
const text = `# İade

Ürünü 30 gün içinde geri gönderebilirsin. Kutusunda olmalı.

- Siparişi aç
- Kodu yaz

Paran karta iade edilir.`
const ideas: EditorSuggestion[] = [
  {
    id: "days",
    old: "Ürünü 30 gün içinde geri gönderebilirsin.",
    new: "Ürünü 14 gün içinde geri gönderebilirsin.",
    why: "Koşullar 14 gün diyor.",
    by: "bot",
  },
  { id: "money", old: "Paran karta iade edilir.", new: "Paran kartına döner.", why: "Daha kısa.", by: "bot" },
]
type Given = Partial<EditorProps> & { dir?: "rtl" }
let latest = ""
const pane = ({ dir, ...props }: Given = {}) => (
  <div dir={dir} className="flex h-140 w-160 flex-col bg-card">
    <Editor
      label="Sayfa"
      defaultValue={text}
      people={people}
      me="sen"
      labels={labels}
      onValueChange={(document) => {
        latest = markdownOf(document)
      }}
      {...props}
    />
  </div>
)
const open = async (props?: Given) => {
  latest = ""
  const screen = await render(pane(props))
  await settle()
  return screen
}
const host = (name = "Sayfa") => page.getByRole("textbox", { name }).element() as HTMLElement
const words = () => host().innerText
/** Selects words of the text like a person with a mouse would. */
async function select(part: string, isEnd = false) {
  host().focus()
  const walker = document.createTreeWalker(host(), NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const node = walker.currentNode as Text
    const from = node.data.indexOf(part)
    if (from < 0) continue
    getSelection()!.setBaseAndExtent(node, isEnd ? from + part.length : from, node, from + part.length)
    document.dispatchEvent(new Event("selectionchange"))
    await new Promise((resolve) => setTimeout(resolve, 40))
    return
  }
  throw new Error(`${part} is not in the text`)
}
const button = (name: string) => page.getByRole("button", { name, exact: true })
const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot=${name}]`)!

test("people write, and the app gets the whole text", async () => {
  await open()
  await select("olmalı.", true)
  await userEvent.keyboard(" Fişi de ekle.")
  expect(latest).toContain("Kutusunda olmalı. Fişi de ekle.")
})
test("Markdown becomes what it means while it is typed", async () => {
  await open({ defaultValue: "" })
  host().focus()
  await userEvent.keyboard("# Başlık{Enter}- bir{Enter}iki")
  expect(latest.trim()).toBe("# Başlık\n\n- bir\n- iki")
})
test("the tools come with a selection, change it, and go again", async () => {
  await open()
  expect(slot("editor-tools").inert).toBe(true)
  await select("Kutusunda")
  await expect.poll(() => slot("editor-tools").inert).toBe(false)
  await settle()
  const [tools, frame] = [slot("editor-tools").getBoundingClientRect(), slot("editor").getBoundingClientRect()]
  expect(tools.left).toBeGreaterThanOrEqual(frame.left)
  expect(tools.right).toBeLessThanOrEqual(frame.right)
  await button("Kalın").click()
  expect(latest).toContain("**Kutusunda** olmalı.")
  await expect.element(button("Kalın")).toHaveAttribute("aria-pressed", "true")
  await select("olmalı.", true)
  await expect.poll(() => slot("editor-tools").inert).toBe(true)
})
test("an accepted suggestion changes only its words, and undo opens it again", async () => {
  const onAnswer = vi.fn()
  await open({ suggestions: ideas, onAnswer })
  await expect.element(page.getByText("Koşullar 14 gün diyor.")).toBeVisible()
  await button("Kabul et").click()
  expect(latest).toContain("Ürünü 14 gün içinde geri gönderebilirsin. Kutusunda olmalı.")
  await expect.element(page.getByText("Daha kısa.")).toBeVisible()
  await button("Geri al").click()
  expect(latest).toContain("Ürünü 30 gün")
  await expect.element(page.getByText("Koşullar 14 gün diyor.")).toBeVisible()
  await button("Geri çevir").click()
  await button("Geri çevir").click()
  await expect.element(page.getByText("Öneri yok")).toBeVisible()
  expect(onAnswer.mock.calls).toEqual([
    ["days", "accepted"],
    ["days", "open"],
    ["days", "refused"],
    ["money", "refused"],
  ])
  expect(latest.trim()).toBe(text)
})
test("a suggestion keeps to its words while somebody writes above it, and is lost with them", async () => {
  const onAnswer = vi.fn()
  await open({ suggestions: ideas, onAnswer })
  await select("İade", true)
  await userEvent.keyboard(" ve değişim")
  expect(document.querySelectorAll("[data-offer]").length).toBeGreaterThan(0)
  await select("karta iade edilir.")
  await userEvent.keyboard("{Delete}")
  await expect.poll(() => onAnswer.mock.calls).toEqual([["money", "lost"]])
})
test("a sentence says who wrote it and who approved it", async () => {
  await open({ suggestions: ideas.slice(0, 1) })
  await button("Kabul et").click()
  await select("14", true)
  await expect.element(page.getByText("Editör yazdı, Sen onayladı")).toBeVisible()
  await page.getByRole("switch", { name: "Agent'ın yazdıkları" }).click()
  await settle()
  const beds = [...host().parentElement!.previousElementSibling!.children].filter((one) => one.hasAttribute("data-on"))
  expect(beds).toHaveLength(1)
})
test("an agent looks at one sentence when it is asked, and only suggests", async () => {
  const run = vi.fn(async () => ({ new: "Kutusunu sakla.", why: "Ne yapılacağını söyler." }))
  await open({ asks: [{ label: "Sadeleştir", by: "bot", run }] })
  await select("Kutusunda")
  await page.getByRole("button", { name: "Sadeleştir" }).click()
  expect(run).toHaveBeenCalledWith("Kutusunda olmalı.")
  await expect.element(page.getByText("Ne yapılacağını söyler.")).toBeVisible()
  expect(latest).toBe("")
  await button("Kabul et").click()
  expect(latest).toContain("Kutusunu sakla.")
})
test("an agent keeps its own face, and people have none of it", async () => {
  await open({
    people: [{ ...people[0]!, tone: "lagoon", cut: 5 }, { ...people[1]!, tone: "rose" }, people[2]!],
    suggestions: ideas,
  })
  const faces = [...document.querySelectorAll<HTMLElement>("[data-slot=avatar]")]
  expect(
    faces.filter(({ dataset }) => dataset.kind === "agent").map(({ dataset }) => [dataset.tone, dataset.cut]),
  ).toContainEqual(["lagoon", "5"])
  expect(faces.every(({ dataset }) => dataset.kind === "agent" || !dataset.tone)).toBe(true)
})

test("says so when the agent could not look", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {})
  await open({ asks: [{ label: "Sadeleştir", by: "bot", run: () => Promise.reject(new Error("offline")) }] })
  await select("Kutusunda")
  await page.getByRole("button", { name: "Sadeleştir" }).click()
  await expect.element(page.getByText("Bakamadım")).toBeVisible()
})
test("an @ calls somebody by keyboard", async () => {
  const onMention = vi.fn()
  await open({ onMention })
  await select("olmalı.", true)
  await userEvent.keyboard(" @e")
  await expect.element(page.getByRole("option", { name: "Editör" })).toHaveAttribute("aria-selected", "true")
  expect(page.getByRole("option").elements()).toHaveLength(2)
  await userEvent.keyboard("{ArrowDown}{Enter}")
  expect(onMention).toHaveBeenCalledWith("elif")
  expect(latest).toContain("olmalı. @Elif")
})
test("a paragraph moves with Alt and the arrow keys, and with it its cursor", async () => {
  await open()
  await select("Paran", true)
  await userEvent.keyboard("{Alt>}{ArrowUp}{/Alt}")
  expect(latest.indexOf("Paran")).toBeLessThan(latest.indexOf("Siparişi"))
  await userEvent.keyboard("!")
  expect(latest).toContain("Paran! karta")
})
test("a paragraph is dragged by its handle, follows the hand and lands where it is dropped", async () => {
  vi.spyOn(Element.prototype, "setPointerCapture").mockImplementation(() => {})
  await open()
  const block = (index: number) => host().children[index]!.getBoundingClientRect()
  const grip = page.getByRole("button", { name: "Taşı", includeHidden: true }).element() as HTMLElement
  const last = block(3)
  host().dispatchEvent(
    new PointerEvent("pointermove", {
      bubbles: true,
      pointerType: "mouse",
      clientX: last.left + 5,
      clientY: last.top + 5,
    }),
  )
  await expect.poll(() => grip.inert).toBe(false)
  await settle()
  const start = grip.getBoundingClientRect().top + 5
  const send = (type: string, clientY: number) =>
    grip.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        button: 0,
        buttons: type === "pointerup" ? 0 : 1,
        pointerId: 1,
        pointerType: "mouse",
        isPrimary: true,
        clientX: last.left - 20,
        clientY,
      }),
    )
  send("pointerdown", start)
  const goal = block(1).top - last.top - 6
  for (let step = 1; step <= 8; step++) {
    send("pointermove", start + (goal * step) / 8)
    await new Promise(requestAnimationFrame)
  }
  send("pointerup", start + goal)
  await expect.poll(() => latest.indexOf("Paran") > 0 && latest.indexOf("Paran") < latest.indexOf("Ürünü")).toBe(true)
  await settle()
  expect(document.querySelector("[data-lifted]")).toBeNull()
})
test("an older version is only shown, and can be brought back", async () => {
  const ref = React.createRef<EditorHandle>()
  const version = { document: documentOf("# İade\n\nBize yaz.") }
  const screen = await open({ ref, suggestions: ideas })
  await screen.rerender(pane({ ref, suggestions: ideas, version }))
  expect(words()).toContain("Bize yaz.")
  expect(host().contentEditable).toBe("false")
  await expect.poll(() => slot("suggestions").inert).toBe(true)
  expect(latest).toBe("")
  await screen.rerender(pane({ ref, suggestions: ideas }))
  expect(words()).toContain("Kutusunda olmalı.")
  await screen.rerender(pane({ ref, suggestions: ideas, version }))
  ref.current!.replace(version.document)
  await screen.rerender(pane({ ref, suggestions: ideas }))
  expect(latest.trim()).toBe("# İade\n\nBize yaz.")
  expect(host().contentEditable).toBe("true")
  host().focus()
  await userEvent.keyboard("{ControlOrMeta>}z{/ControlOrMeta}")
  expect(latest.trim()).toBe(text)
})
test("what an agent wrote is added at the end, and undone in one step", async () => {
  const ref = React.createRef<EditorHandle>()
  await open({ ref })
  ref.current!.insert("## Kutu yoksa\n\nSağlam bir kutu olur.", { who: "bot", ok: "sen" })
  expect(latest.trim().endsWith("Sağlam bir kutu olur.")).toBe(true)
  ref.current!.focus()
  await userEvent.keyboard("{ControlOrMeta>}z{/ControlOrMeta}")
  expect(latest.trim()).toBe(text)
})
test("Tab works inside a list, and after Escape it leaves the text", async () => {
  await render(
    <div>
      {pane({ people: people.slice(1) })}
      <button>Sonra</button>
    </div>,
  )
  await select("Kodu", true)
  await userEvent.keyboard("{Tab}")
  expect(latest).toMatch(/- Siparişi aç\n +- Kodu yaz/)
  expect(document.activeElement).toBe(host())
  await userEvent.keyboard("{Escape}{Tab}")
  expect(document.activeElement).not.toBe(host())
})
test("two texts on one page do not mix", async () => {
  await render(
    <React.StrictMode>
      <div>
        {pane({ label: "Bir", defaultValue: "Bir var." })}
        {pane({
          label: "İki",
          defaultValue: "İki var.",
          suggestions: [{ id: "a", old: "İki var.", new: "İki de var.", why: "Akıcı." }],
        })}
      </div>
    </React.StrictMode>,
  )
  await userEvent.click(page.getByRole("button", { name: "Kabul et" }).last())
  await expect.poll(() => host("İki").innerText).toContain("İki de var.")
  expect(host("Bir").innerText).toContain("Bir var.")
})
test("on a phone the text stays where it is when the last suggestion is answered", async () => {
  await render(
    <div className="flex h-140 w-80 flex-col">
      <Editor
        label="Sayfa"
        defaultValue={text}
        people={people}
        me="sen"
        labels={{ ...labels, open: (count) => (count ? `${count} öneri` : "Bekleyen hiçbir öneri yok") }}
        suggestions={ideas.slice(0, 1)}
      />
    </div>,
  )
  await settle()
  const before = host().getBoundingClientRect().top
  await button("Geri çevir").click()
  await settle()
  expect(host().getBoundingClientRect().top).toBe(before)
})
/** What a browser would hand over, without the clipboard of whoever runs this. */
function pasteInto(target: HTMLElement, data: Record<string, string>) {
  const clipboardData = new DataTransfer()
  for (const [type, value] of Object.entries(data)) clipboardData.setData(type, value)
  target.dispatchEvent(new ClipboardEvent("paste", { clipboardData, bubbles: true, cancelable: true }))
}
const source = () => slot("editor-source").querySelector("textarea")!

test("signs around words become a look while they are typed, and Backspace brings them back", async () => {
  await open({ defaultValue: "" })
  host().focus()
  await userEvent.keyboard("Bu **çok** önemli, _bak_: `kod` ve [[site](/a).")
  expect(latest.trim()).toBe("Bu **çok** önemli, *bak*: `kod` ve [site](/a).")
  await userEvent.keyboard(" **son**")
  expect(latest).toContain("**son**")
  await userEvent.keyboard("{Backspace}")
  expect(words()).toContain("**son*")
  await userEvent.keyboard("{Enter}---yeni")
  expect(latest.trim().endsWith("---\n\nyeni")).toBe(true)
})
test("Markdown that is pasted becomes a text", async () => {
  await open({ defaultValue: "" })
  host().focus()
  pasteInto(host(), { "text/plain": "## Kargo\n\n- hızlı\n- **ücretsiz**\n\n| A | B |\n| --- | --- |\n| 1 | 2 |" })
  expect(latest.trim()).toBe("## Kargo\n\n- hızlı\n- **ücretsiz**\n\n| A | B |\n| --- | --- |\n| 1 | 2 |")
})
test("plain words that are pasted stay as they are", async () => {
  await open({ defaultValue: "" })
  host().focus()
  pasteInto(host(), { "text/plain": "bir satır\niki satır" })
  expect(latest.trim()).toBe("bir satır\n\niki satır")
})
test("HTML that is pasted keeps what it means, and nothing else", async () => {
  await open({ defaultValue: "" })
  host().focus()
  pasteInto(host(), {
    "text/plain": "x",
    "text/html": `<b style="font-weight:normal"><h2 style="color:red">Kargo</h2><p><span style="font-weight:700">Hızlı</span><br>ve <i>ucuz</i></p><script>alert(1)</script></b>`,
  })
  expect(latest.trim()).toBe("## Kargo\n\n**Hızlı**\n\nve *ucuz*")
})
test("an address that is pasted over words becomes their link", async () => {
  await open()
  await select("karta")
  pasteInto(host(), { "text/plain": "https://sedefui.dev" })
  expect(latest).toContain("Paran [karta](https://sedefui.dev) iade edilir.")
})
test("the text is given and replaced as HTML", async () => {
  const ref = React.createRef<EditorHandle>()
  await open({ ref, defaultValue: { html: "<h1>İade</h1><p>Bize <strong>yaz</strong>.</p>" } })
  expect(words()).toContain("Bize yaz.")
  ref.current!.insert({ html: "<ul><li>Ara</li></ul>" }, { who: "bot" })
  expect(latest.trim()).toBe("# İade\n\nBize **yaz**.\n\n- Ara")
  ref.current!.replace({ html: "<p>Yeni</p>" })
  expect(latest.trim()).toBe("Yeni")
})
test.each([
  ["markdown", "14 gün", "30 gün"],
  ["html", "14 gün", "30 gün"],
] as const)("the text is changed as %s, and its suggestions and authors stay", async (kind, next, old) => {
  const onAnswer = vi.fn()
  const document = documentOf(text, { who: "bot", ok: "elif" })
  const props = { defaultValue: document, suggestions: ideas, onAnswer }
  const screen = await open(props)
  await screen.rerender(pane({ ...props, source: kind }))
  await settle()
  expect(page.getByRole("textbox", { name: "Sayfa" }).elements()).toEqual([source()])
  expect(source().value).toContain(kind === "html" ? "<h1>İade</h1>" : "# İade")
  await userEvent.fill(source(), source().value.replace(old, next).replace("Kodu yaz", "Kodu yaz <b"))
  if (kind === "html") {
    // Half a tag would swallow what is behind it.
    await new Promise((resolve) => setTimeout(resolve, 500))
    expect(latest).toBe("")
  }
  await userEvent.fill(source(), source().value.replace(" <b", ""))
  await expect.poll(() => latest).toContain("Ürünü 14 gün içinde")
  await screen.rerender(pane(props))
  await settle()
  expect(words()).toContain("Ürünü 14 gün içinde")
  expect(onAnswer.mock.calls).toEqual([["days", "lost"]])
  await select("Siparişi")
  await expect.element(page.getByText("Editör yazdı, Elif onayladı")).toBeVisible()
  await userEvent.keyboard("{ControlOrMeta>}z{/ControlOrMeta}")
  expect(latest).toContain("Ürünü 30 gün içinde")
})
test("the last words of a source are not lost when it is closed at once", async () => {
  const screen = await open()
  await screen.rerender(pane({ source: "markdown" }))
  await userEvent.fill(source(), "Son söz")
  await screen.rerender(pane())
  expect(latest.trim()).toBe("Son söz")
})
test("the source of an older version is only shown", async () => {
  await open({ source: "markdown", version: { document: documentOf("# Eski") } })
  expect(source().value).toBe("# Eski")
  expect(source().readOnly).toBe(true)
})
test("without agents there is neither a bar nor a card", async () => {
  await open({ people: people.slice(1) })
  expect([slot("editor-bar"), slot("suggestions")]).toEqual([null, null])
})
test.each([
  ["light", undefined],
  ["dark", undefined],
  ["light", "rtl"],
] as const)("is accessible in %s, dir=%s", async (theme, dir) => {
  setTheme(theme)
  const screen = await open({ suggestions: ideas, dir })
  await expectNoAxeViolations(screen.container)
  await screen.rerender(pane({ suggestions: ideas, dir, source: "markdown" }))
  await settle()
  await expectNoAxeViolations(screen.container)
})
