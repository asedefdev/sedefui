import { afterEach, expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { settle } from "@/registry/test/animations"
import { setTheme } from "@/registry/test/theme"
import { CopyButton, CopyValue, LinkValue, type CopyValueProps } from "./copy-value"

const labels = { copy: (name: string) => `Copy ${name}`, copied: "Copied", refused: (keys: string) => `Press ${keys}` }
const iban = (props: Partial<CopyValueProps> = {}) => (
  <main>
    <CopyValue name="IBAN" value="DE89 3704" copies="DE893704" labels={labels} {...props} />
  </main>
)
const row = () => page.getByRole("button", { name: /^IBAN( DE89 3704)?, Copy IBAN$/ })
const said = () => page.getByRole("status").element().textContent
const allow = () => vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue()
/** Neither the new way nor the old one. */
const refuse = () => {
  vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("no"))
  vi.spyOn(document, "execCommand").mockReturnValue(false)
}
/** What the copy key of the keyboard would take. */
const taken = () => {
  const clipboardData = new DataTransfer()
  const event = new ClipboardEvent("copy", { clipboardData, bubbles: true, cancelable: true })
  document.body.dispatchEvent(event)
  return event.defaultPrevented ? clipboardData.getData("text/plain") : undefined
}
afterEach(() => vi.restoreAllMocks())

test("a press copies the form that the other side needs, and says so for a moment", async () => {
  const write = allow()
  await render(iban())
  await row().click()
  expect(write).toHaveBeenCalledWith("DE893704")
  await expect.poll(said).toBe("IBAN, Copied")
  await expect.poll(said, { timeout: 3000 }).toBe("")
})
test("the mark for copying waits for the mouse, or is always there", async () => {
  const sign = () => getComputedStyle(row().element().querySelector("svg")!).opacity
  const { rerender } = await render(iban())
  expect(sign()).toBe("0")
  await rerender(iban({ marked: true }))
  await expect.poll(sign).toBe("1")
})
test("it works with the keyboard", async () => {
  const write = allow()
  await render(iban({ copies: undefined }))
  await userEvent.keyboard("{Tab}{Enter}")
  expect(write).toHaveBeenCalledWith("DE89 3704")
})
test("a secret is not on the page, and is copied all the same", async () => {
  const write = allow()
  await render(iban({ value: "", copies: "hidden words", secret: true }))
  expect(document.body.innerHTML).not.toContain("hidden words")
  await row().click()
  expect(write).toHaveBeenCalledWith("hidden words")
})
test("when the browser refuses, the value is marked and the copy key takes the right text", async () => {
  refuse()
  await render(iban())
  await row().click()
  await expect.poll(said).toMatch(/^IBAN, Press (⌘C|Ctrl C)$/)
  expect(getSelection()!.toString()).toBe("DE89 3704")
  expect(taken()).toBe("DE893704")
  await expect.poll(said).toBe("IBAN, Copied")
  // Only once. After that the key belongs to the page again.
  expect(taken()).toBeUndefined()
})
test("without the new way, the old one still works", async () => {
  vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("no"))
  let text
  vi.spyOn(document, "execCommand").mockImplementation(() => {
    text = taken()
    return true
  })
  await render(iban())
  await row().click()
  await expect.poll(said).toBe("IBAN, Copied")
  expect(text).toBe("DE893704")
})
test("the button asks for its text when it is pressed, and keeps its size", async () => {
  const write = allow()
  const text = vi.fn(() => "all of it")
  await render(
    <CopyButton text={text} labels={labels}>
      Copy all
    </CopyButton>,
  )
  expect(text).not.toHaveBeenCalled()
  const button = page.getByRole("button", { name: "Copy all" })
  const { width } = button.element().getBoundingClientRect()
  await button.click()
  expect(write).toHaveBeenCalledWith("all of it")
  await expect.poll(said).toBe("Copied")
  expect(button.element().getBoundingClientRect().width).toBe(width)
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  await render(iban())
  await settle()
  await expectNoAxeViolations(document.body)
})

const address = (value: string, bare = false) => (
  <main style={{ width: 280 }}>
    <LinkValue name="Page" value={value} bare={bare} labels={{ ...labels, newTab: "opens in a new tab" }} />
  </main>
)
const long = "https://example.com/a/very/long/address/that/does/not/fit/into/one/line.html?part=3"
test("a whole address is a link, and breaks instead of being cut", async () => {
  const write = allow()
  await render(address(long))
  const link = page.getByRole("link", { name: `${long} opens in a new tab` })
  await expect.element(link).toHaveAttribute("href", long)
  await expect.element(link).toHaveAttribute("rel", "noopener noreferrer")
  expect(link.element().getClientRects().length).toBeGreaterThan(1)
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(innerWidth)
  await page.getByRole("button", { name: "Copy Page" }).click()
  expect(write).toHaveBeenCalledWith(long)
})
test.each(["javascript:alert(1)", "data:text/html,x", "//example.com", "example.com", "ftp://example.com"])(
  "%s stays text",
  async (value) => {
    await render(address(value, true))
    await expect.element(page.getByText(value)).toBeVisible()
    await expect.element(page.getByRole("link")).not.toBeInTheDocument()
  },
)
test.each(["light", "dark"])("an address has no accessibility problems in %s", async (theme) => {
  setTheme(theme)
  await render(address(long))
  await settle()
  await expectNoAxeViolations(document.body)
  setTheme("light")
})

test("an address that works once is only marked, and waits while it is made", async () => {
  const invite = (value?: string) => (
    <LinkValue
      name="Invite"
      canOpen={false}
      value={value}
      labels={{ ...labels, newTab: "opens in a new tab", making: "Making a link" }}
    />
  )
  const screen = await render(invite())
  await expect.element(page.getByRole("status").filter({ hasText: "Making a link" })).toBeVisible()
  await expect.element(page.getByRole("button")).toBeDisabled()
  await screen.rerender(invite("https://example.com/i/1"))
  expect(document.querySelector("a")).toBeNull()
  await page.getByText("https://example.com/i/1").click()
  expect(getSelection()!.toString()).toBe("https://example.com/i/1")
  await expect.element(page.getByRole("button")).toBeEnabled()
})
test("hands it to another app where the device can do that", async () => {
  const share = vi.fn(() => Promise.reject(new Error("closed")))
  Object.defineProperty(navigator, "share", { value: share, configurable: true })
  try {
    await render(
      <LinkValue
        name="Page"
        value="https://example.com"
        labels={{ ...labels, newTab: "opens in a new tab", share: "Share" }}
      />,
    )
    await page.getByRole("button", { name: "Share" }).click()
    expect(share).toHaveBeenCalledWith({ url: "https://example.com" })
  } finally {
    Reflect.deleteProperty(navigator, "share")
  }
})
test("nothing moves when the address comes, where its lines are kept free", async () => {
  const link = (value?: string) => (
    <main style={{ width: 280 }}>
      <LinkValue
        bare
        name="Page"
        value={value}
        lines={3}
        labels={{ ...labels, newTab: "opens in a new tab", making: "Making a link" }}
      />
    </main>
  )
  const height = () => document.querySelector("[data-slot=link-value]")!.getBoundingClientRect().height
  const screen = await render(link())
  const before = height()
  await screen.rerender(link(long))
  expect(height()).toBe(before)
  await screen.rerender(link("https://example.com"))
  expect(height()).toBe(before)
})
test("it has no button of its own where the page has one", async () => {
  await render(
    <LinkValue name="Page" copyable={false} value={long} labels={{ ...labels, newTab: "opens in a new tab" }} />,
  )
  await expect.element(page.getByRole("link")).toBeVisible()
  await expect.element(page.getByRole("button")).not.toBeInTheDocument()
})
