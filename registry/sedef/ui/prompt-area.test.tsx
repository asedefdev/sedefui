import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import {
  PromptArea,
  PromptBar,
  PromptContext,
  PromptContextItem,
  PromptGoal,
  PromptInput,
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
