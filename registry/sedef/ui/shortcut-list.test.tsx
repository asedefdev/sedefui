import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { settle } from "@/registry/test/animations"
import { setTheme } from "@/registry/test/theme"
import { ShortcutKeys, ShortcutList } from "./shortcut-list"

const list = (
  <main>
    <ShortcutList
      label="Shortcuts"
      groups={[
        { label: "Anywhere", items: [{ keys: "Mod+k", label: "Search" }] },
        { label: "On an invoice", items: [{ keys: "h", label: "Hand over" }] },
      ]}
      labels={{ start: "Click here", listening: "Listening", free: (keys) => `${keys} is free` }}
    />
    <button type="button">After</button>
  </main>
)
const said = () => page.getByRole("status").element().textContent

test("it says what the pressed keys do, or that nothing uses them", async () => {
  await render(list)
  expect(said()).toBe("Click here")
  await userEvent.keyboard("{Tab}")
  await expect.poll(said).toBe("Listening")
  await userEvent.keyboard("h")
  await expect.poll(said).toBe("Hand over")
  await userEvent.keyboard("{Control>}k{/Control}")
  await expect.poll(said).toBe("Search")
  await userEvent.keyboard("j")
  await expect.poll(said).toBe("J is free")
})
test("the shortcut itself does not run, and any other key still reaches the page", async () => {
  const page = vi.fn()
  const hear = (event: KeyboardEvent) => page(event.key)
  addEventListener("keydown", hear)
  await render(list)
  await userEvent.keyboard("{Tab}")
  page.mockClear()
  await userEvent.keyboard("hj")
  expect(page.mock.calls).toEqual([["j"]])
  removeEventListener("keydown", hear)
})
test("Tab leaves it, and then it does not listen any more", async () => {
  await render(list)
  await userEvent.keyboard("{Tab}h{Tab}")
  expect(document.activeElement).toBe(page.getByRole("button", { name: "After" }).element())
  await expect.poll(said).toBe("Click here")
  await userEvent.keyboard("h")
  expect(said()).toBe("Click here")
})
test("keys are written like on the keyboard, from left to right in every language", async () => {
  await render(
    <div dir="rtl">
      <ShortcutKeys keys="Mod+Shift+k" />
    </div>,
  )
  const keys = [...document.querySelectorAll("kbd")]
  expect(["⌘⇧K", "CtrlShiftK"]).toContain(keys.map((one) => one.textContent).join(""))
  expect(keys[0]!.getBoundingClientRect().left).toBeLessThan(keys[2]!.getBoundingClientRect().left)
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  await render(list)
  await userEvent.keyboard("{Tab}h")
  await settle()
  await expectNoAxeViolations(document.body)
})
