import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Button } from "./button"
import {
  PromptArea,
  PromptAttach,
  PromptBar,
  PromptContext,
  PromptContextItem,
  PromptGoal,
  PromptIdeas,
  PromptInput,
  PromptNote,
  PromptPanel,
  PromptPanelItem,
  PromptPanelList,
  PromptSend,
  PromptWays,
} from "./prompt-area"

const goals: Record<string, string> = { now: "Şu adıma gider: Gönder", next: "En sona eklenir" }
function Example({
  onSend = () => {},
  onFiles,
  width = "w-160",
}: {
  onSend?: (text: string) => void | Promise<void>
  onFiles?: (files: File[]) => void
  width?: string
}) {
  const [way, setWay] = React.useState("now")
  const [files, setFiles] = React.useState(["Faturalar", "Müşteriler"])
  return (
    <div className={width}>
      <PromptArea onSend={onSend} onFiles={onFiles}>
        <PromptContext>
          {files.map((name) => (
            <PromptContextItem
              key={name}
              onRemove={() => setFiles(files.filter((one) => one !== name))}
              removeLabel={`${name}, çıkar`}
            >
              {name}
            </PromptContextItem>
          ))}
        </PromptContext>
        <PromptInput label="Ajana yazın" />
        <PromptBar>
          <PromptWays
            label="Nereye gitsin?"
            ways={[
              { value: "now", label: "Şimdi" },
              { value: "next", label: "Sıraya" },
            ]}
            value={way}
            onValueChange={setWay}
          />
          <PromptGoal>{goals[way]}</PromptGoal>
          <PromptSend label="Gönder" />
        </PromptBar>
      </PromptArea>
    </div>
  )
}
const input = () => page.getByRole("textbox", { name: "Ajana yazın" })
const send = () => page.getByRole("button", { name: "Gönder" })
const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot=${name}]`)!

test("Enter sends the words without the space around them, and the field is empty", async () => {
  const onSend = vi.fn()
  await render(<Example onSend={onSend} />)
  await input().click()
  await userEvent.keyboard("  Daha nazik yaz {Enter}")
  expect(onSend).toHaveBeenCalledExactlyOnceWith("Daha nazik yaz")
  await expect.element(input()).toHaveValue("")
  await expect.element(input()).toHaveFocus()
})
test("Shift and Enter starts a new line, and the field grows with it", async () => {
  const onSend = vi.fn()
  await render(<Example onSend={onSend} />)
  const before = input().element().clientHeight
  await input().click()
  await userEvent.keyboard("Bir{Shift>}{Enter}{/Shift}iki{Shift>}{Enter}{/Shift}üç")
  await expect.element(input()).toHaveValue("Bir\niki\nüç")
  expect(input().element().clientHeight).toBeGreaterThan(before)
  expect(onSend).not.toHaveBeenCalled()
})
test("On a phone Enter starts a new line, and with Ctrl it still sends", async () => {
  const real = window.matchMedia
  const phone = vi
    .spyOn(window, "matchMedia")
    .mockImplementation((query) =>
      query === "(pointer: coarse)" ? ({ matches: true } as MediaQueryList) : real.call(window, query),
    )
  try {
    const onSend = vi.fn()
    await render(
      <PromptArea onSend={onSend}>
        <PromptInput label="Ajana yazın" mentions={[{ id: "a", name: "Defter" }]} mentionsLabel="Kişiler" />
      </PromptArea>,
    )
    await input().click()
    await userEvent.keyboard("Bir{Enter}iki @def")
    await expect.element(page.getByRole("option", { name: "Defter" })).toBeVisible()
    // While the list of names is open, Enter chooses from it, as everywhere.
    await userEvent.keyboard("{Enter}")
    await expect.element(input()).toHaveValue("Bir\niki @Defter ")
    expect(onSend).not.toHaveBeenCalled()
    await userEvent.keyboard("{Control>}{Enter}{/Control}")
    expect(onSend).toHaveBeenCalledExactlyOnceWith("Bir\niki @Defter")
  } finally {
    phone.mockRestore()
  }
})
test("Enter that chooses a word in an input method does not send", async () => {
  const onSend = vi.fn()
  await render(<Example onSend={onSend} />)
  await input().fill("こんにちは")
  input()
    .element()
    .dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true, isComposing: true }))
  expect(onSend).not.toHaveBeenCalled()
})
test("sends nothing while there are no words, and the button says so", async () => {
  const onSend = vi.fn()
  await render(<Example onSend={onSend} />)
  await expect.element(send()).toHaveAttribute("aria-disabled", "true")
  await input().fill("   ")
  await userEvent.keyboard("{Enter}")
  expect(onSend).not.toHaveBeenCalled()
  await input().fill("Yaz")
  await expect.element(send()).not.toHaveAttribute("aria-disabled")
})
test("two quick presses send once", async () => {
  const onSend = vi.fn()
  await render(<Example onSend={onSend} />)
  await input().fill("Yaz")
  const form = slot("prompt-area") as HTMLFormElement
  form.requestSubmit()
  form.requestSubmit()
  expect(onSend).toHaveBeenCalledTimes(1)
})
test("the words come back when they could not be sent, unless something else is there by then", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {})
  const failures: (() => void)[] = []
  await render(
    <Example
      onSend={() =>
        new Promise((_, reject) => {
          failures.push(() => reject(new Error("offline")))
        })
      }
    />,
  )
  await input().fill("Birinci")
  await userEvent.keyboard("{Enter}")
  await expect.element(input()).toHaveValue("")
  failures[0]!()
  await expect.element(input()).toHaveValue("Birinci")
  await userEvent.keyboard("{Enter}")
  await input().fill("İkinci")
  failures[1]!()
  await new Promise((resolve) => setTimeout(resolve, 50))
  await expect.element(input()).toHaveValue("İkinci")
})
test("says where the words go before they are sent", async () => {
  await render(<Example />)
  await expect.element(page.getByText(goals.now!)).toBeVisible()
  await page.getByRole("radio", { name: "Sıraya" }).click()
  await expect.element(page.getByText(goals.next!)).toBeVisible()
  expect(slot("prompt-goal").getAttribute("aria-live")).toBe("polite")
})
test("taking something out of the context keeps the focus in the prompt", async () => {
  await render(<Example />)
  await page.getByRole("button", { name: "Faturalar, çıkar" }).click()
  await expect.element(page.getByText("Faturalar")).not.toBeInTheDocument()
  await expect.element(input()).toHaveFocus()
})
test("takes files that are dropped or pasted, and leaves pasted text alone", async () => {
  const onFiles = vi.fn()
  await render(<Example onFiles={onFiles} />)
  const data = new DataTransfer()
  data.items.add(new File(["x"], "haziran.pdf"))
  slot("prompt-area").dispatchEvent(new DragEvent("drop", { dataTransfer: data, bubbles: true, cancelable: true }))
  input()
    .element()
    .dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }))
  expect(onFiles.mock.calls.map(([files]) => files[0].name)).toEqual(["haziran.pdf", "haziran.pdf"])
  const text = new DataTransfer()
  text.setData("text/plain", "Yaz")
  const paste = new ClipboardEvent("paste", { clipboardData: text, bubbles: true, cancelable: true })
  input().element().dispatchEvent(paste)
  expect(paste.defaultPrevented).toBe(false)
  expect(onFiles).toHaveBeenCalledTimes(2)
})
test("in a narrow place the ways get a row of their own, and nothing sticks out", async () => {
  await render(<Example width="w-72" />)
  await settle()
  expect(slot("prompt-ways").getBoundingClientRect().bottom).toBeLessThanOrEqual(
    slot("prompt-send").getBoundingClientRect().top,
  )
  expect(slot("prompt-area").scrollWidth).toBeLessThanOrEqual(slot("prompt-area").clientWidth)
})
test("a part outside PromptArea says what is wrong", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {})
  await expect(render(<PromptSend label="Gönder" />)).rejects.toThrow("inside")
})
test.each(["light", "dark"])("has no accessibility violations in %s", async (theme) => {
  setTheme(theme)
  await render(<Example />)
  await input().fill("Yaz")
  await settle()
  await expectNoAxeViolations(document.body)
})

const mates = [
  { id: "stock", name: "Stok", note: "Sayım" },
  { id: "words", name: "Çeviri", note: "Üç dilde metin" },
  { id: "ada", name: "Ada Işık" },
]
const calling = (onSend = (_: string) => {}) => (
  <div className="mt-80 w-96">
    <PromptArea onSend={onSend}>
      <PromptInput label="Ajana yazın" mentions={mates} mentionsLabel="Kişiler" />
      <PromptBar>
        <PromptSend label="Gönder" />
      </PromptBar>
    </PromptArea>
  </div>
)
const list = () => page.getByRole("listbox", { name: "Kişiler" })
const chosen = () => document.querySelector("[role=option][aria-selected=true]")?.textContent

test("an @ opens the names, and letters without their marks find them", async () => {
  const onSend = vi.fn()
  await render(calling(onSend))
  await input().click()
  await userEvent.keyboard("Bunu @")
  await expect.element(list()).toBeVisible()
  expect(document.querySelectorAll("[role=option]")).toHaveLength(3)
  await expect.element(input()).toHaveFocus()
  await userEvent.keyboard("ce")
  await expect.poll(() => document.querySelectorAll("[role=option]").length).toBe(1)
  expect(input().element().getAttribute("aria-activedescendant")).toBe(document.querySelector("[role=option]")!.id)
  await userEvent.keyboard("{Enter}")
  await expect.element(input()).toHaveValue("Bunu @Çeviri ")
  expect(onSend).not.toHaveBeenCalled()
  await userEvent.keyboard("yapsın{Enter}")
  expect(onSend).toHaveBeenCalledExactlyOnceWith("Bunu @Çeviri yapsın")
})
test("the arrow keys go through the names, and Escape closes them without leaving", async () => {
  await render(calling())
  await input().click()
  await userEvent.keyboard("@")
  await expect.element(list()).toBeVisible()
  await userEvent.keyboard("{ArrowDown}")
  expect(chosen()).toContain("Çeviri")
  await userEvent.keyboard("{ArrowUp}{ArrowUp}")
  expect(chosen()).toContain("Ada")
  await userEvent.keyboard("{Escape}")
  await expect.poll(() => document.querySelector("[role=listbox]")).toBeNull()
  await expect.element(input()).toHaveFocus()
  await expect.element(input()).toHaveValue("@")
})
test("a name goes in where the caret is, and a click chooses, too", async () => {
  await render(calling())
  await input().fill("Selam , bakar mısın")
  const field = input().element() as HTMLTextAreaElement
  field.focus()
  field.setSelectionRange(6, 6)
  await userEvent.keyboard("@ı")
  await page.getByRole("option", { name: /Ada Işık/ }).click()
  await expect.element(input()).toHaveValue("Selam @Ada Işık , bakar mısın")
  await expect.element(input()).toHaveFocus()
  expect(field.selectionStart).toBe("Selam @Ada Işık ".length)
})
test("a mail address opens nothing", async () => {
  await render(calling())
  await input().click()
  await userEvent.keyboard("me@st")
  expect(document.querySelector("[role=listbox]")).toBeNull()
})
test.each(["light", "dark"])("has no axe violations with the names open in %s", async (theme) => {
  setTheme(theme)
  await render(calling())
  await input().click()
  await userEvent.keyboard("@")
  await expect.element(list()).toBeVisible()
  await settle()
  await expectNoAxeViolations(document.body)
})

test.each(["light", "dark"] as const)(
  "in a card it is a flat bed, and what goes along lies on it as plates, in %s",
  async (theme) => {
    setTheme(theme)
    await render(
      <div className="w-96 rounded-3xl bg-card p-2">
        <PromptArea variant="bed" onSend={() => {}}>
          <PromptContext>
            <PromptContextItem>Faturalar</PromptContextItem>
          </PromptContext>
          <PromptInput label="Ajana yazın" placeholder="Bir şey iste" />
          <PromptBar>
            <PromptWays
              label="Nereye gitsin?"
              ways={[
                { value: "now", label: "Şimdi" },
                { value: "next", label: "Sıraya" },
              ]}
              value="now"
              onValueChange={() => {}}
            />
            <PromptGoal>Yeni bir iş başlatır</PromptGoal>
            <PromptSend label="Gönder" />
          </PromptBar>
        </PromptArea>
      </div>,
    )
    await settle()
    const color = (name: string) => {
      const probe = document.body.appendChild(Object.assign(document.createElement("i"), { className: name }))
      const { backgroundColor } = getComputedStyle(probe)
      probe.remove()
      return backgroundColor
    }
    const area = getComputedStyle(slot("prompt-area"))
    expect(area.boxShadow).toBe("none")
    expect(area.backdropFilter).toBe("none")
    expect(area.backgroundColor).toBe(color("bg-bed"))
    // A second bed on the first would be as bright as the plate in it.
    expect(getComputedStyle(slot("prompt-ways")).backgroundColor).toBe("rgba(0, 0, 0, 0)")
    expect(getComputedStyle(slot("prompt-context-item")).backgroundColor).toBe(color("bg-plate"))
    await expectNoAxeViolations(document.body)
  },
)
test("two with the same name are told apart when the words are sent, and a name is a chip meanwhile", async () => {
  const sent: [string, string[]][] = []
  let called: string[] = []
  const twins = [
    { id: "a", name: "Defter", note: "Muhasebe", face: <i data-testid="face" /> },
    { id: "b", name: "Defter", note: "Depo" },
  ]
  await render(
    <div className="mt-80 w-96">
      <PromptArea onSend={(text) => void sent.push([text, called])}>
        <PromptInput
          label="Ajana yazın"
          mentions={twins}
          mentionsLabel="Kişiler"
          onCalledChange={(ids) => (called = ids)}
        />
      </PromptArea>
    </div>,
  )
  await input().click()
  await userEvent.keyboard("@def{ArrowDown}{Enter}")
  await expect.element(input()).toHaveValue("@Defter ")
  await userEvent.keyboard("ve @def{Enter}")
  expect(page.getByTestId("face").elements().length).toBeGreaterThan(0)
  await userEvent.keyboard("saysın{Enter}")
  expect(sent).toEqual([["@Defter ve @Defter saysın", ["b", "a"]]])
  expect(called).toEqual([])
})

const line = (row: boolean) => (
  <PromptArea row={row} onSend={() => {}}>
    <PromptContext>
      <PromptContextItem>Faturalar</PromptContextItem>
    </PromptContext>
    <PromptInput label="Ajana yazın" />
    <PromptBar>
      <Button variant="ghost" size="icon" aria-label="Ekle" />
      <PromptSend label="Gönder" />
    </PromptBar>
  </PromptArea>
)
test.each(["ltr", "rtl"])(
  "in one line the buttons stand around the field, and stay below when it grows: %s",
  async (dir) => {
    await render(<div dir={dir}>{line(true)}</div>)
    const box = (element: Element) => element.getBoundingClientRect()
    const [add, field, go] = [
      page.getByRole("button", { name: "Ekle" }).element(),
      slot("prompt-field"),
      send().element(),
    ]
    const order = [add, field, go].map((one) => box(one).left)
    expect(order).toEqual([...order].sort((a, b) => (dir === "rtl" ? b - a : a - b)))
    expect(box(field).height).toBeCloseTo(box(go).height, 0)
    expect(box(field).top).toBeCloseTo(box(go).top, 0)
    expect(box(slot("prompt-context")).bottom).toBeLessThanOrEqual(box(field).top)
    await input().fill("bir\niki\nüç\ndört")
    expect(box(field).height).toBeGreaterThan(box(go).height * 2)
    expect(box(go).bottom).toBeCloseTo(box(field).bottom, 0)
    expect(box(add).bottom).toBeCloseTo(box(field).bottom, 0)
  },
)
test("what is written, and the caret, stay when one line becomes two", async () => {
  const screen = await render(line(true))
  await input().fill("yarım kalan")
  const field = input().element()
  await screen.rerender(line(false))
  expect(input().element()).toBe(field)
  await expect.element(input()).toHaveValue("yarım kalan")
  await expect.element(input()).toHaveFocus()
  expect(send().element().getBoundingClientRect().top).toBeGreaterThanOrEqual(field.getBoundingClientRect().bottom)
})

const go = vi.fn()
function Site({
  row = false,
  open = false,
  note,
  reason,
}: {
  row?: boolean
  open?: boolean
  note?: string
  reason?: string
}) {
  const [photo, setPhoto] = React.useState<string>()
  const [isNoted, setNoted] = React.useState(true)
  return (
    <div className="w-80">
      <PromptArea row={row} onSend={() => {}}>
        <PromptNote open={!!note && isNoted} closeLabel="Kapat" onClose={() => setNoted(false)}>
          {note}
        </PromptNote>
        <PromptPanel
          open={open}
          title="Yayınlanacaklar"
          count={30}
          reason={reason}
          actions={<Button disabled={!!reason}>Yayınla</Button>}
        >
          <PromptPanelList>
            {Array.from({ length: 30 }, (_, index) => (
              <PromptPanelItem key={index} onClick={() => go(index)}>
                Değişiklik {index}
              </PromptPanelItem>
            ))}
          </PromptPanelList>
        </PromptPanel>
        <PromptContext>
          {photo && (
            <PromptContextItem picture={photo} onRemove={() => setPhoto(undefined)} removeLabel="Fotoğrafı çıkar">
              Fotoğraf
            </PromptContextItem>
          )}
        </PromptContext>
        <PromptInput label="Ajana yazın" />
        <PromptBar>
          <PromptAttach
            label="Fotoğraf ekle"
            accept="image/png"
            maxSize={10}
            wrongType="Yalnızca PNG."
            tooLarge="Çok büyük."
            onChoose={(file) => setPhoto(`data:,${file.name}`)}
          />
          <PromptSend label="Gönder" />
        </PromptBar>
      </PromptArea>
    </div>
  )
}
const drop = (name: string, type: string, size = 1) => {
  const data = new DataTransfer()
  data.items.add(new File(["x".repeat(size)], name, { type }))
  slot("prompt-area").dispatchEvent(new DragEvent("drop", { dataTransfer: data, bubbles: true, cancelable: true }))
}
const tall = (name: string) => slot(name).getBoundingClientRect().height

test.each([false, true])(
  "what is closed takes no room, and the draft and the caret stay when it opens: row %s",
  async (row) => {
    const screen = await render(<Site row={row} />)
    await settle()
    const plain = tall("prompt-area")
    const inner = slot("prompt-field").getBoundingClientRect().top - slot("prompt-area").getBoundingClientRect().top
    // Only the inset of the area is above the field.
    expect(inner).toBeLessThan(16)
    await input().fill("yarım kalan")
    ;(input().element() as HTMLTextAreaElement).setSelectionRange(2, 2)
    await screen.rerender(<Site row={row} open />)
    await settle()
    expect(tall("prompt-area")).toBeGreaterThan(plain + 100)
    expect(tall("prompt-panel")).toBeLessThan(innerHeight * 0.33 + 160)
    await expect.element(input()).toHaveFocus()
    expect((input().element() as HTMLTextAreaElement).selectionStart).toBe(2)
    await page.getByRole("button", { name: "Değişiklik 2", exact: true }).click()
    expect(go).toHaveBeenLastCalledWith(2)
    expect(slot("prompt-area").scrollWidth).toBeLessThanOrEqual(slot("prompt-area").clientWidth)
    await screen.rerender(<Site row={row} />)
    // It still holds its rows while it closes, but nothing can be pressed.
    expect(slot("prompt-panel").querySelectorAll("li")).toHaveLength(30)
    expect(slot("prompt-panel").firstElementChild).toHaveAttribute("inert")
    await settle()
    expect(tall("prompt-area")).toBeCloseTo(plain, 0)
    await expect.element(input()).toHaveValue("yarım kalan")
  },
)
test("the panel says why its button cannot be used", async () => {
  await render(<Site open reason="Önce süren iş bitsin." />)
  await expect.element(page.getByText("Önce süren iş bitsin.")).toBeVisible()
  expect(page.getByRole("region", { name: "Yayınlanacaklar 30" }).element()).toBeTruthy()
})
test("a note stays until it is closed, the next one takes its place, and the keyboard goes back to the field", async () => {
  const screen = await render(<Site note="Bitti." />)
  const words = page.getByText("Bitti.").element()
  expect(words.closest("[role=status]")).toBe(slot("prompt-note"))
  await screen.rerender(<Site note={"Uzun bir cevap. ".repeat(60)} />)
  expect(document.contains(words)).toBe(true)
  await settle()
  expect(tall("prompt-note")).toBeLessThan(180)
  // More than can be seen, so the keyboard can scroll it.
  await expect.poll(() => words.parentElement!.tabIndex).toBe(0)
  await input().click()
  await userEvent.keyboard("{Shift>}{Tab}{/Shift}{Enter}")
  await expect.element(input()).toHaveFocus()
  await settle()
  expect(tall("prompt-note")).toBeLessThan(1)
})
test("one picture is chosen or dropped, and what does not fit is said under the field", async () => {
  await render(<Site />)
  const before = tall("prompt-area")
  drop("belge.pdf", "application/pdf")
  await expect.element(page.getByRole("alert")).toHaveTextContent("Yalnızca PNG.")
  await settle()
  expect(tall("prompt-area")).toBeGreaterThan(before)
  drop("dev.png", "image/png", 11)
  await expect.element(page.getByRole("alert")).toHaveTextContent("Çok büyük.")
  const file = document.querySelector<HTMLInputElement>("input[type=file]")!
  const data = new DataTransfer()
  data.items.add(new File(["x"], "vitrin.png", { type: "image/png" }))
  file.files = data.files
  file.dispatchEvent(new Event("change", { bubbles: true }))
  await expect.element(page.getByText("Fotoğraf", { exact: true })).toBeVisible()
  expect(document.querySelector("li img")).toHaveAttribute("src", "data:,vitrin.png")
  expect(slot("prompt-problem").firstElementChild).toHaveAttribute("inert")
  await page.getByRole("button", { name: "Fotoğrafı çıkar" }).click()
  await expect.element(input()).toHaveFocus()
})
test("several files are taken at once, and each one that does not fit is named with its reason", async () => {
  const onChooseMany = vi.fn()
  const file = (name: string, type: string, size = 1) => new File(["x".repeat(size)], name, { type })
  await render(
    <PromptArea onSend={() => {}}>
      <PromptInput label="Mesaj" />
      <PromptBar>
        <PromptAttach
          label="Dosya ekle"
          accept="image/png,.pdf"
          maxSize={10}
          wrongType="Yalnızca PNG ve PDF."
          tooLarge="En çok 10 bayt."
          onChooseMany={onChooseMany}
        />
      </PromptBar>
    </PromptArea>,
  )
  const chooser = document.querySelector<HTMLInputElement>("input[type=file]")!
  expect(chooser.multiple).toBe(true)
  const give = (...files: File[]) => {
    const data = new DataTransfer()
    for (const one of files) data.items.add(one)
    slot("prompt-area").dispatchEvent(new DragEvent("drop", { dataTransfer: data, bubbles: true, cancelable: true }))
  }
  give(
    file("a.png", "image/png"),
    file("plan.dwg", ""),
    file("b.pdf", "application/pdf"),
    file("dev.png", "image/png", 11),
  )
  expect(onChooseMany).toHaveBeenCalledOnce()
  expect(onChooseMany.mock.lastCall![0].map(({ name }: File) => name)).toEqual(["a.png", "b.pdf"])
  await expect
    .poll(() => [...slot("prompt-problem").querySelectorAll("li")].map((one) => one.textContent))
    .toEqual(["plan.dwg Yalnızca PNG ve PDF.", "dev.png En çok 10 bayt."])
  await expect.element(page.getByRole("alert")).toBeVisible()
  // None of them fits, so nothing is given on.
  give(file("plan.dwg", ""))
  expect(onChooseMany).toHaveBeenCalledOnce()
  // What fits takes the words about the others away.
  give(file("c.png", "image/png"))
  expect(onChooseMany).toHaveBeenCalledTimes(2)
  await expect.poll(() => slot("prompt-problem").firstElementChild!.hasAttribute("inert")).toBe(true)
})
test("an idea is written and not sent, another takes its place, and words of the person stay", async () => {
  const onSend = vi.fn()
  await render(
    <PromptArea onSend={onSend}>
      <PromptIdeas label="Öneriler" ideas={["Saatleri değiştir", "Hizmet ekle"]} />
      <PromptInput label="Ajana yazın" />
      <PromptSend label="Gönder" />
    </PromptArea>,
  )
  await page.getByRole("button", { name: "Saatleri değiştir" }).click()
  await expect.element(input()).toHaveValue("Saatleri değiştir")
  await expect.element(input()).toHaveFocus()
  expect((input().element() as HTMLTextAreaElement).selectionStart).toBe(17)
  await page.getByRole("button", { name: "Hizmet ekle" }).click()
  await expect.element(input()).toHaveValue("Hizmet ekle")
  await input().fill("Bir de")
  await page.getByRole("button", { name: "Hizmet ekle" }).click()
  await expect.element(input()).toHaveValue("Bir de Hizmet ekle")
  expect(onSend).not.toHaveBeenCalled()
})
test.each(["light", "dark"])("what opens around the field has no accessibility violations in %s", async (theme) => {
  setTheme(theme)
  await render(<Site open note={"Uzun bir cevap. ".repeat(60)} reason="Önce süren iş bitsin." />)
  drop("belge.pdf", "application/pdf")
  await expect.element(page.getByRole("alert")).toHaveTextContent("Yalnızca PNG.")
  await settle()
  await expectNoAxeViolations(document.body)
})

test("beside a field in a row of the app, the button that sends stands at the end", async () => {
  const screen = await render(
    <div className="w-120">
      <PromptArea variant="bed" onSend={() => {}}>
        <div className="flex items-end">
          <PromptInput label="Ajana yazın" />
          <PromptBar>
            <PromptSend label="Gönder" />
          </PromptBar>
        </div>
      </PromptArea>
    </div>,
  )
  const end = () => {
    const area = screen.container.querySelector("form")!.getBoundingClientRect()
    return area.right - screen.getByRole("button", { name: "Gönder" }).element().getBoundingClientRect().right
  }
  expect(end()).toBeLessThan(12)

  // The area itself as the row.
  await screen.rerender(
    <div className="w-120">
      <PromptArea variant="bed" className="flex-row items-end" onSend={() => {}}>
        <PromptInput label="Ajana yazın" />
        <PromptSend label="Gönder" />
      </PromptArea>
    </div>,
  )
  expect(end()).toBeLessThan(12)
})
