import { DirectionProvider } from "@base-ui/react/direction-provider"
import { afterEach, expect, test } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { settle } from "@/registry/test/animations"
import { setTheme } from "@/registry/test/theme"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs"

function Example({ names = ["Content", "Settings", "History"] }: { names?: string[] }) {
  return (
    <Tabs defaultValue={names[0]}>
      <TabsList aria-label="Page">
        {names.map((name) => (
          <TabsTrigger key={name} value={name}>
            {name}
          </TabsTrigger>
        ))}
      </TabsList>
      {names.map((name) => (
        <TabsContent key={name} value={name}>
          Panel {name}
        </TabsContent>
      ))}
    </Tabs>
  )
}
const focused = () => document.activeElement?.textContent
const tab = (name: string) => page.getByRole("tab", { name })
afterEach(async () => {
  document.documentElement.dir = ""
  await page.viewport(1024, 768)
})

test("arrow keys move between tabs, Home and End jump, reversed in rtl", async () => {
  const screen = await render(<Example />)
  await tab("Content").click()
  for (const [key, name] of [
    ["ArrowRight", "Settings"],
    ["End", "History"],
    ["Home", "Content"],
  ] as const) {
    await userEvent.keyboard(`{${key}}`)
    await expect.poll(focused).toBe(name)
  }
  document.documentElement.dir = "rtl"
  await screen.rerender(
    <DirectionProvider direction="rtl">
      <Example />
    </DirectionProvider>,
  )
  await tab("Content").click()
  await userEvent.keyboard("{ArrowLeft}")
  await expect.poll(focused).toBe("Settings")
})
test("shows the panel of the chosen tab, tied to its name", async () => {
  await render(<Example />)
  await tab("Settings").click()
  await expect.element(page.getByRole("tabpanel", { name: "Settings" })).toHaveTextContent("Panel Settings")
  await expect.element(tab("Settings")).toHaveAttribute("aria-selected", "true")
})
test("many tabs scroll sideways instead of widening the page", async () => {
  await page.viewport(375, 667)
  await render(<Example names={Array.from({ length: 12 }, (_, i) => `Section ${i + 1}`)} />)
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(375)
  await tab("Section 1").nth(0).click()
  await userEvent.keyboard("{End}")
  await expect.poll(focused).toBe("Section 12")
  // A browser scrolls by whole pixels, and a tab may end between two.
  await expect.poll(() => document.activeElement!.getBoundingClientRect().right).toBeLessThan(376)
})
test("the plate stays under its tab when the page turns to a language that is read the other way", async () => {
  const names = ["Content", "Settings and access", "History"]
  const page = (direction: "ltr" | "rtl") => (
    <DirectionProvider direction={direction}>
      <div dir={direction}>
        <Example names={names} />
      </div>
    </DirectionProvider>
  )
  const screen = await render(page("ltr"))
  await settle()
  await screen.rerender(page("rtl"))
  await settle()
  const left = (element: Element) => Math.round(element.getBoundingClientRect().left)
  expect(left(document.querySelector("[data-slot=tabs-indicator]")!)).toBe(left(tab("Content").element()))
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  await render(<Example />)
  await settle()
  await expectNoAxeViolations(document.body)
})
