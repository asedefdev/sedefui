import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { FileIcon } from "../lib/icons"
import { AppFrame, AppPage, useAppFrame } from "./app-frame"
import { Button } from "./button"
import { Sidebar, SidebarGroup, SidebarItem } from "./sidebar"

const labels = { menu: "Menü", panel: "Yardım paneli", edge: "Panelin genişliği" }
const text = "Bu ay kırk sekiz sipariş geldi, üç tanesi gecikti. ".repeat(12)
const Opener = () => {
  const { panelOpen, setPanelOpen } = useAppFrame()
  return (
    <Button aria-expanded={panelOpen} onClick={() => setPanelOpen(!panelOpen)}>
      Yardım
    </Button>
  )
}

function Example({ width = 1240, dir, first = false }: { width?: number; dir?: "rtl"; first?: boolean }) {
  const [isOpen, setIsOpen] = React.useState(first)
  const [place, setPlace] = React.useState("Siparişler")
  return (
    <main dir={dir} className="bg-background" style={{ width }}>
      <AppFrame
        className="h-140"
        place={place}
        panelOpen={isOpen}
        onPanelOpenChange={setIsOpen}
        labels={labels}
        panel={
          <div className="p-4">
            <Button onClick={() => setIsOpen(false)}>Kapat</Button>
          </div>
        }
        menu={(narrow, onNarrowChange) => (
          <Sidebar
            label="Ana menü"
            title="Atölye"
            narrow={narrow}
            onNarrowChange={onNarrowChange}
            narrowLabel="Daralt"
            widenLabel="Genişlet"
          >
            <SidebarGroup>
              {["Siparişler", "Ürünler"].map((one) => (
                <SidebarItem
                  key={one}
                  icon={<FileIcon />}
                  current={place === one}
                  render={<button type="button" />}
                  onClick={() => setPlace(one)}
                >
                  {one}
                </SidebarItem>
              ))}
            </SidebarGroup>
          </Sidebar>
        )}
      >
        <AppPage key={place} title={place} note="Bu ay" actions={<Opener />}>
          <p data-testid="text">{text}</p>
        </AppPage>
      </AppFrame>
    </main>
  )
}
const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot=${name}]`)!
const box = (element: Element) => element.getBoundingClientRect()
const button = (name: string) => page.getByRole("button", { name, exact: true })
const lines = () => {
  const { width, height, top } = box(page.getByTestId("text").element())
  return [width, height, top].map(Math.round).join()
}
const rest = async () => {
  await settle()
  await new Promise((done) => setTimeout(done, 120))
  await settle()
}
/** All that a value was while something moved. */
const watch = async (read: () => string, act: () => Promise<void>) => {
  const seen = new Set([read()])
  let isOn = true
  const look = () => {
    seen.add(read())
    if (isOn) requestAnimationFrame(look)
  }
  look()
  await act()
  await rest()
  isOn = false
  return [...seen]
}
const open = async (props: React.ComponentProps<typeof Example> = {}) => {
  await page.viewport((props.width ?? 1240) + 20, 800)
  await render(<Example {...props} />)
  await rest()
}

test.each([undefined, "rtl"] as const)(
  "the lines of a page stay while the panel opens and closes, dir=%s",
  async (dir) => {
    await open({ dir })
    expect(await watch(lines, () => button("Yardım").click())).toHaveLength(1)
    expect(box(slot("app-frame-panel")).width).toBe(352)
    expect(await watch(lines, () => button("Kapat").click())).toHaveLength(1)
  },
)
test("the menu makes room for the panel, and has its own way again without it", async () => {
  await open()
  const wide = slot("sidebar").offsetWidth
  await button("Yardım").click()
  await rest()
  expect(slot("sidebar").offsetWidth).toBeLessThan(wide / 3)
  await button("Genişlet").click()
  await rest()
  expect(slot("sidebar").offsetWidth).toBe(wide)
  await button("Kapat").click()
  await rest()
  await button("Yardım").click()
  await rest()
  expect(slot("sidebar").offsetWidth).toBeLessThan(wide / 3)
})
test("the panel lies beside the page, or over it when there is too little room", async () => {
  await open({ first: true })
  expect(box(slot("app-frame-page")).right).toBeLessThan(box(slot("app-frame-panel")).left)
})
function Bare({ width = 1240, ground }: { width?: number; ground?: "wash" }) {
  const [place, setPlace] = React.useState("Siparişler")
  return (
    <main className="bg-background" style={{ width }}>
      <AppFrame
        className="h-140"
        place={place}
        ground={ground}
        labels={{ menu: "Menü" }}
        menu={() => (
          <Sidebar label="Ana menü">
            <SidebarGroup>
              <SidebarItem icon={<FileIcon />} render={<button type="button" />} onClick={() => setPlace("Ürünler")}>
                Ürünler
              </SidebarItem>
            </SidebarGroup>
          </Sidebar>
        )}
      >
        <AppPage key={place} title={place}>
          <p>{text}</p>
        </AppPage>
      </AppFrame>
    </main>
  )
}
test("an app without an agent has no panel, and nothing that could be pulled", async () => {
  await page.viewport(1260, 800)
  await render(<Bare />)
  await rest()
  expect([slot("app-frame-panel"), document.querySelector("[role=separator]")]).toEqual([null, null])
  await expectNoAxeViolations(document.body)
})
test("without a panel, a phone goes from the page to the menu and back", async () => {
  await page.viewport(420, 800)
  await render(<Bare width={400} />)
  await rest()
  await button("Menü").click()
  await expect.poll(() => slot("app-frame-menu").inert).toBe(false)
  await button("Ürünler").click()
  await expect.poll(() => slot("app-frame-page").inert).toBe(false)
  await expect.element(page.getByRole("heading", { name: "Ürünler" })).toBeInViewport()
})
test("the light of the theme lies under everything in glass, and in solid it is the same bed as ever", async () => {
  await page.viewport(1260, 800)
  const ground = () => getComputedStyle(slot("app-frame")).backgroundColor
  const { rerender } = await render(<Bare />)
  const bed = ground()
  await rerender(<Bare ground="wash" />)
  await rest()
  const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!
  const drawn = (color: string) => {
    canvas.clearRect(0, 0, 1, 1)
    canvas.fillStyle = color
    canvas.fillRect(0, 0, 1, 1)
    return [...canvas.getImageData(0, 0, 1, 1).data]
  }
  drawn(bed).forEach((one, i) => expect(Math.abs(one - drawn(ground())[i]!)).toBeLessThanOrEqual(8))
  expect(getComputedStyle(slot("app-frame"), "::before").opacity).toBe("0")
  document.documentElement.dataset.material = "glass"
  await rest()
  expect(drawn(ground())[3]).toBe(255)
  expect(getComputedStyle(slot("app-frame"), "::before").opacity).toBe("1")
  delete document.documentElement.dataset.material
})
test("over the page, Escape closes the panel", async () => {
  await open({ width: 780, first: true })
  expect(box(slot("app-frame-page")).right).toBeGreaterThan(box(slot("app-frame-panel")).left)
  button("Kapat").element().focus()
  await userEvent.keyboard("{Escape}")
  await expect.element(button("Yardım")).toHaveAttribute("aria-expanded", "false")
})
test("a closed panel cannot be reached, and the keyboard goes back to what opened it", async () => {
  await open()
  expect(slot("app-frame-panel").inert).toBe(true)
  button("Yardım").element().focus()
  await userEvent.keyboard("{Enter}")
  await rest()
  button("Kapat").element().focus()
  await userEvent.keyboard("{Enter}")
  await rest()
  await expect.element(button("Yardım")).toHaveFocus()
})
test.each([undefined, "rtl"] as const)(
  "the arrow keys and a pull make the panel wider, and pulled far enough it closes, dir=%s",
  async (dir) => {
    await open({ first: true, dir })
    const edge = page.getByRole("separator", { name: "Panelin genişliği" }).element() as HTMLElement
    edge.focus()
    await userEvent.keyboard(dir ? "{ArrowRight}" : "{ArrowLeft}")
    await rest()
    expect(slot("app-frame-panel").offsetWidth).toBe(384)
    expect(edge.ariaValueNow).toBe("24")
    vi.spyOn(Element.prototype, "setPointerCapture").mockImplementation(() => {})
    const pull = async (by: number, end = "pointerup") => {
      const x = box(edge).x + 8
      const send = (type: string, far: number) =>
        edge.dispatchEvent(
          new PointerEvent(type, {
            bubbles: true,
            cancelable: true,
            pointerId: 1,
            button: 0,
            clientX: x + (dir ? -far : far),
            clientY: 200,
          }),
        )
      send("pointerdown", 0)
      for (const share of [0.4, 0.8, 1]) {
        send("pointermove", by * share)
        await new Promise(requestAnimationFrame)
      }
      if (end === "Escape") window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }))
      else send(end, by)
      await rest()
    }
    await pull(-48)
    expect(slot("app-frame-panel").offsetWidth).toBe(432)
    await pull(-60, "Escape")
    expect(slot("app-frame-panel").offsetWidth).toBe(432)
    await pull(300)
    expect(slot("app-frame-panel").inert).toBe(true)
  },
)
test.each([undefined, "rtl"] as const)("on a phone the parts lie side by side, one at a time, dir=%s", async (dir) => {
  await open({ width: 390, dir })
  const inView = () => ["menu", "page", "panel"].filter((name) => !slot(`app-frame-${name}`).inert)
  const frame = box(slot("app-frame"))
  expect(inView()).toEqual(["page"])
  expect(Math.abs(box(slot("app-frame-page")).left - frame.left)).toBeLessThan(10)
  await button("Menü").click()
  await expect.poll(inView).toEqual(["menu"])
  await expect.poll(() => slot("app-frame-menu").contains(document.activeElement)).toBe(true)
  await page.getByRole("button", { name: "Ürünler" }).click()
  await expect.poll(inView).toEqual(["page"])
  await expect.element(page.getByRole("heading", { name: "Ürünler" })).toBeVisible()
  await button("Yardım").click()
  await expect.poll(inView).toEqual(["panel"])
  await button("Kapat").click()
  await expect.poll(inView).toEqual(["page"])
  await expect.element(button("Yardım")).toHaveFocus()
})
test("on a phone a tap beside the menu goes back to the page", async () => {
  await open({ width: 390 })
  await button("Menü").click()
  await expect.poll(() => slot("app-frame-menu").inert).toBe(false)
  await rest()
  await userEvent.click(slot("app-frame"), { position: { x: 380, y: 300 } })
  await expect.poll(() => slot("app-frame-page").inert).toBe(false)
})
test("a swipe to the panel tells the app that it is open", async () => {
  await open({ width: 390 })
  slot("app-frame-panel").parentElement!.scrollTo({ left: 9999, behavior: "instant" })
  await expect.poll(() => slot("app-frame-panel").inert).toBe(false)
  expect(document.querySelector("[aria-expanded]")!.getAttribute("aria-expanded")).toBe("true")
})
test.each(["light", "dark"] as const)("has no axe violations, %s", async (theme) => {
  setTheme(theme)
  await open({ first: true })
  await expectNoAxeViolations(document.body)
})
