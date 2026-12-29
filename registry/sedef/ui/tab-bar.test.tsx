import * as React from "react"
import { expect, test } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { TabBar, TabBarFrame, TabBarItem, type TabBarProps } from "./tab-bar"

const names = ["Konuşmalar", "Onaylar", "Hesap"]
function Example({
  width = 390,
  count,
  dir,
  start = "Konuşmalar",
  ...props
}: Partial<TabBarProps> & { width?: number; count?: string | number; dir?: "rtl"; start?: string }) {
  const [at, setAt] = React.useState(start)
  return (
    <main dir={dir} style={{ width, height: 600 }}>
      <TabBarFrame
        bar={
          <TabBar label="Ana menü" {...props}>
            {names.map((name) => (
              <TabBarItem
                key={name}
                href={`#${name}`}
                onClick={(event) => {
                  event.preventDefault()
                  setAt(name)
                }}
                current={at === name}
                icon={<svg aria-hidden="true" />}
                count={name === "Onaylar" ? count : undefined}
                countLabel="3 onay bekliyor"
              >
                {name}
              </TabBarItem>
            ))}
          </TabBar>
        }
      >
        <input aria-label="Yazı" />
        <div style={{ height: 1200 }} />
        <p>Son satır</p>
      </TabBarFrame>
    </main>
  )
}
const link = (name: string) => page.getByRole("link", { name })
const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect()
const plate = () => box("[data-slot=tab-bar-plate]")
const scroller = () => document.querySelector<HTMLElement>("[data-slot=tab-bar-page]")!

test("the places are links, and the open one is marked", async () => {
  await render(<Example />)
  await expect.element(page.getByRole("navigation", { name: "Ana menü" })).toBeVisible()
  await expect.element(link("Konuşmalar")).toHaveAttribute("aria-current", "page")
  await link("Hesap").click()
  await expect.element(link("Hesap")).toHaveAttribute("aria-current", "page")
  await expect.element(link("Konuşmalar")).not.toHaveAttribute("aria-current")
  await settle()
  await expect.poll(() => Math.abs(plate().left - link("Hesap").element().getBoundingClientRect().left)).toBeLessThan(2)
})
test("it lies at the bottom of a phone, and all places are as wide", async () => {
  await render(<Example />)
  const bar = box("[data-slot=tab-bar] ul")
  const frame = box("[data-slot=tab-bar-frame]")
  expect(bar.top).toBeGreaterThan(frame.bottom - 100)
  expect(bar.bottom).toBeLessThan(frame.bottom)
  const widths = [...document.querySelectorAll("[data-slot=tab-bar-item]")].map((one) => one.getBoundingClientRect())
  expect(Math.max(...widths.map(({ width }) => width)) - Math.min(...widths.map(({ width }) => width))).toBeLessThan(1)
  for (const { height } of widths) expect(height).toBeGreaterThanOrEqual(44)
})
test("the end of the page comes to rest above it", async () => {
  await render(<Example />)
  scroller().scrollTop = 9999
  const last = page.getByText("Son satır").element().getBoundingClientRect()
  expect(last.bottom).toBeLessThanOrEqual(box("[data-slot=tab-bar] ul").top)
})
test.each([undefined, "rtl"] as const)(
  "when there is room it stands at the side, and the page stays (%s)",
  async (dir) => {
    const screen = await render(<Example dir={dir} />)
    await page.getByRole("textbox").fill("yarım kalan")
    const before = page.getByRole("textbox").element()
    await screen.rerender(<Example dir={dir} width={800} />)
    await settle()
    expect(page.getByRole("textbox").element()).toBe(before)
    await expect.element(page.getByRole("textbox")).toHaveValue("yarım kalan")
    const bar = box("[data-slot=tab-bar] ul")
    const frame = box("[data-slot=tab-bar-frame]")
    if (dir) expect(frame.right - bar.right).toBeLessThan(24)
    else expect(bar.left - frame.left).toBeLessThan(24)
    expect(bar.height).toBeGreaterThan(bar.width)
    const field = before.getBoundingClientRect()
    expect(dir ? field.right <= bar.left : field.left >= bar.right).toBe(true)
    await link("Hesap").click()
    await settle()
    await expect.poll(() => Math.abs(plate().top - link("Hesap").element().getBoundingClientRect().top)).toBeLessThan(2)
  },
)
test("inside a place it slides away and cannot be reached, but stays at the side of a wide screen", async () => {
  const screen = await render(<Example hidden />)
  await settle()
  await expect.element(link("Hesap")).not.toBeInTheDocument()
  expect(getComputedStyle(scroller()).paddingBottom).toBe("0px")
  await screen.rerender(<Example hidden width={800} />)
  await settle()
  await expect.element(link("Hesap")).toBeVisible()
})
test("a bar that a class hides leaves no room at the side", async () => {
  const screen = await render(<Example width={800} />)
  await settle()
  const left = () => scroller().getBoundingClientRect().left - box("[data-slot=tab-bar-frame]").left
  expect(left()).toBeGreaterThan(60)
  document.querySelector<HTMLElement>("[data-slot=tab-bar]")!.style.display = "none"
  expect(left()).toBeCloseTo(0, 0)
  await screen.unmount()
})
test("what waits is read in words, and the mark moves nothing", async () => {
  const screen = await render(<Example />)
  const width = () => document.querySelectorAll("[data-slot=tab-bar-item]")[1]!.getBoundingClientRect().width
  const before = width()
  await screen.rerender(<Example count="99+" />)
  await settle()
  await expect.element(page.getByRole("link", { name: "Onaylar 3 onay bekliyor", exact: true })).toBeVisible()
  expect(width()).toBe(before)
  expect(getComputedStyle(document.querySelectorAll("[data-slot=tab-bar-count]")[1]!).opacity).toBe("1")
  await screen.rerender(<Example />)
  await settle()
  await expect.element(page.getByRole("link", { name: "Onaylar", exact: true })).toBeVisible()
  expect(getComputedStyle(document.querySelectorAll("[data-slot=tab-bar-count]")[1]!).opacity).toBe("0")
})
const five = {
  Türkçe: ["Konuşmalar", "Onay bekleyenler", "Hesabım", "Bildirimler", "Arama"],
  Deutsch: ["Nachrichten", "Genehmigungen", "Konto", "Benachrichtigungen", "Suche"],
}
function Five({ width, names, dir }: { width: number; names: string[]; dir?: "rtl" }) {
  const [at, setAt] = React.useState(names[0])
  return (
    <main dir={dir} style={{ width, height: 600 }}>
      <TabBarFrame
        bar={
          <TabBar label="Menü">
            {names.map((name) => (
              <TabBarItem key={name} href={`#${name}`} onClick={() => setAt(name)} current={at === name} icon={<svg />}>
                {name}
              </TabBarItem>
            ))}
          </TabBar>
        }
      >
        <p>Seite</p>
      </TabBarFrame>
    </main>
  )
}
/** Where the letters of a name really are, whatever its box is. */
const letters = (name: string) => {
  const range = document.createRange()
  range.selectNodeContents(page.getByText(name, { exact: true }).element())
  return range.getBoundingClientRect()
}
const isShown = (name: string) => getComputedStyle(page.getByText(name, { exact: true }).element()).opacity !== "0"
test.each([
  ["Türkçe", 390],
  ["Türkçe", 320],
  ["Deutsch", 390],
  ["Deutsch", 320],
  ["Deutsch", 800],
] as const)("no name of five is cut or lies on another (%s, %i px)", async (language, width) => {
  const names = five[language]
  await render(<Five width={width} names={names} />)
  await settle()
  const bar = box("[data-slot=tab-bar] ul")
  for (const chosen of names) {
    await link(chosen).click()
    await settle()
    const shown = names.filter(isShown)
    expect(shown).toContain(chosen)
    for (const name of shown) {
      const element = page.getByText(name, { exact: true }).element()
      expect(element.scrollWidth).toBeLessThanOrEqual(element.clientWidth + 1)
      expect(letters(name).left).toBeGreaterThanOrEqual(bar.left)
      expect(letters(name).right).toBeLessThanOrEqual(bar.right)
    }
    if (width < 640)
      for (const [index, name] of shown.slice(1).entries())
        expect(letters(name).left).toBeGreaterThan(letters(shown[index]!).right)
  }
})
test("where not all names fit, only the open place shows its own, and nothing moves for it", async () => {
  await render(<Five width={320} names={five.Deutsch} />)
  await settle()
  const places = () =>
    [...document.querySelectorAll("[data-slot=tab-bar-item]")].map((one) => {
      const { left, width } = one.getBoundingClientRect()
      return [Math.round(left), Math.round(width)]
    })
  const before = places()
  expect(five.Deutsch.filter(isShown)).toEqual(["Nachrichten"])
  await link("Benachrichtigungen").click()
  await settle()
  expect(places()).toEqual(before)
  expect(five.Deutsch.filter(isShown)).toEqual(["Benachrichtigungen"])
  // The others keep their name for screen readers.
  await expect.element(link("Genehmigungen")).toBeInTheDocument()
})
test("the end of the page also clears names of two lines", async () => {
  await render(<Five width={360} names={five.Türkçe} />)
  await settle()
  const free = parseFloat(getComputedStyle(scroller()).paddingBottom)
  expect(free).toBeGreaterThanOrEqual(box("[data-slot=tab-bar-frame]").bottom - box("[data-slot=tab-bar] ul").top)
})
test("it takes the link of a router, and works with the keyboard", async () => {
  await render(
    <TabBar label="Ana menü">
      <TabBarItem icon={null} render={<a href="#x" data-router="" />}>
        Hesap
      </TabBarItem>
    </TabBar>,
  )
  await userEvent.keyboard("{Tab}")
  expect(document.activeElement).toBe(link("Hesap").element())
  expect(document.activeElement!.hasAttribute("data-router")).toBe(true)
})
test.each(["light", "dark"])("no accessibility problems in %s", async (theme) => {
  setTheme(theme)
  await render(<Example count={3} />)
  await settle()
  await expectNoAxeViolations(document.body)
  setTheme("light")
})
