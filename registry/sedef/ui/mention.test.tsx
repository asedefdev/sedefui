import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"

import { Avatar, AvatarFallback } from "./avatar"
import { type Mentionable, MentionInput, MentionText } from "./mention"

const face = (
  <Avatar size="sm">
    <AvatarFallback>DK</AvatarFallback>
  </Avatar>
)
const people: (Mentionable & { href?: string })[] = [
  { id: "d1", name: "Deniz Kaya", note: "Purchasing", face, href: "#d1" },
  { id: "d2", name: "Deniz Kaya", note: "Warehouse", face, href: "#d2" },
  { id: "l", name: "Ledger", face },
  { id: "i", name: "Inês Duarte", blocked: "cannot see invoices" },
]
const names = (all: Mentionable[]) => all.map(({ id }) => id).join(" ") || "nobody"
function Talk({
  onCalled,
  start = "",
  first,
}: {
  onCalled?: (ids: string[]) => void
  start?: string
  first?: string[]
}) {
  const [text, setText] = React.useState(start)
  return (
    <MentionInput
      aria-label="Comment"
      value={text}
      onValueChange={setText}
      people={people}
      called={first}
      onCalledChange={onCalled}
      listLabel="People"
      status={(told, blocked) => `Told: ${names(told)}. Not: ${names(blocked)}`}
    />
  )
}
const area = () => page.getByRole("combobox", { name: "Comment" }).or(page.getByRole("textbox", { name: "Comment" }))
const field = () => document.querySelector("textarea")!

test("a name is chosen from the list, and two with the same name are told apart", async () => {
  const onCalled = vi.fn()
  await render(<Talk onCalled={onCalled} />)
  await userEvent.click(field())
  await userEvent.keyboard("Hello @den")
  await expect.element(page.getByRole("option")).toHaveLength(2)
  await userEvent.keyboard("{ArrowDown}{Enter}")
  await expect.element(area()).toHaveValue("Hello @Deniz Kaya ")
  expect(onCalled).toHaveBeenLastCalledWith(["d2"])
  await expect.poll(() => page.getByRole("status").element().textContent).toContain("Told: d2. Not: nobody")
  await userEvent.keyboard("and @led{Enter}")
  expect(onCalled).toHaveBeenLastCalledWith(["d2", "l"])
  await expect.element(area()).toHaveFocus()
})

test("undo takes back a name, and brings back who was meant", async () => {
  const onCalled = vi.fn()
  await render(<Talk onCalled={onCalled} />)
  await userEvent.click(field())
  await userEvent.keyboard("@den{ArrowDown}{Enter}")
  await expect.element(area()).toHaveValue("@Deniz Kaya ")
  document.execCommand("undo")
  await expect.poll(() => field().value.includes("Kaya")).toBe(false)
  document.execCommand("redo")
  await expect.element(area()).toHaveValue("@Deniz Kaya ")
  await expect.poll(() => onCalled.mock.lastCall?.[0]).toEqual(["d2"])
})

test("says before it is sent who will hear nothing of it", async () => {
  await render(<Talk start="@Inês Duarte and @Ledger" />)
  await expect.poll(() => page.getByRole("status").element().textContent).toContain("Told: l. Not: i")
})

test("the letters under a chip stay where the caret is", async () => {
  await render(<Talk start="Hello @Deniz Kaya, look" first={["d2"]} />)
  await settle()
  const layer = document.querySelector("[data-slot=mention-input] [aria-hidden]")!
  expect(layer.textContent).toContain("Deniz Kaya, look")
  // The layer is as high as the text in the field, so no line breaks elsewhere.
  expect(Math.abs(layer.scrollHeight - field().scrollHeight)).toBeLessThanOrEqual(1)
})

test("a sent text shows a chip with a link for the one who was meant, and leaves the rest alone", async () => {
  await render(
    <p>
      <MentionText
        text="@Deniz Kaya ask `@Ledger`, @Nobody or a@Ledger.example, see https://x.example/@Ledger"
        people={people}
        called={["d2"]}
      />
    </p>,
  )
  const chips = [...document.querySelectorAll("[data-slot=mention]")]
  expect(chips.map((one) => one.getAttribute("href"))).toEqual(["#d2"])
  expect(document.querySelector("p")!.textContent).toMatch(/^@.*Deniz Kaya ask `@Ledger`, @Nobody or a@Ledger/)
})

test("a chip makes no line higher and breaks at the end of one", async () => {
  await render(
    <div className="w-20 text-sm leading-relaxed">
      <p data-testid="plain">Please ask @Deniz Kaya</p>
      <p data-testid="chip">
        <MentionText text="Please ask @Deniz Kaya" people={people} />
      </p>
    </div>,
  )
  const height = (id: string) => page.getByTestId(id).element().getBoundingClientRect().height
  expect(height("chip")).toBe(height("plain"))
  expect(document.querySelector("[data-slot=mention]")!.getClientRects().length).toBe(2)
})

test("the app can draw a name itself, and Tab reaches a link", async () => {
  await render(
    <MentionText
      text="@Deniz Kaya and @Ledger"
      people={people}
      renderMention={(person, name) => (person.id === "l" ? <b>{name}</b> : undefined)}
    />,
  )
  expect(document.querySelector("b")!.textContent).toBe("Ledger")
  await userEvent.tab()
  await expect.element(page.getByRole("link")).toHaveFocus()
})

test.each(["light", "dark"] as const)("is accessible in %s", async (theme) => {
  setTheme(theme)
  await render(
    <div className="bg-background p-4 text-foreground">
      <Talk start="@Inês Duarte has the photos. " />
      <MentionText text="@Deniz Kaya and @Ledger" people={people} />
    </div>,
  )
  await userEvent.click(field())
  await userEvent.keyboard("{Control>}{End}{/Control}@d")
  await settle()
  await expectNoAxeViolations(document.body)
})
