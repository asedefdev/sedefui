import * as React from "react"
import { beforeEach, expect, onTestFinished, test } from "vitest"
import { cdp, page } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { defineTheme, themeCss } from "./lib/define-theme"
import { glass } from "./lib/glass"
import { densities } from "./theme.tokens"
import { Badge } from "./ui/badge"
import { Button } from "./ui/button"
import { Checkbox } from "./ui/checkbox"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "./ui/dialog"
import { Input } from "./ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover"
import { SegmentedControl, SegmentedControlItem } from "./ui/segmented-control"
import { Switch } from "./ui/switch"
import { Table, TableBody, TableCell, TableRow } from "./ui/table"

/** Density, corner, theme and material reach every component without a change to any of them. */
const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot=${name}]`)!
const style = (name: string) => getComputedStyle(slot(name))
const features = (...list: [name: string, value: string][]) =>
  (cdp() as unknown as { send(method: string, params: object): Promise<unknown> }).send("Emulation.setEmulatedMedia", {
    features: list.map(([name, value]) => ({ name, value })),
  })
const popover = (
  <Popover>
    <PopoverTrigger>Open</PopoverTrigger>
    <PopoverContent>Text</PopoverContent>
  </Popover>
)
beforeEach(() => features())

test.each(densities)(
  "%s: buttons, marks, switches and rows with small buttons are large enough, and fit their row",
  async (density) => {
    await render(
      <div data-density={density} className="p-8">
        <Button size="sm">Small</Button>
        <Checkbox aria-label="Mark" />
        <Switch aria-label="On" />
        <Badge>New</Badge>
        <Table>
          <TableBody>
            <TableRow>
              <TableCell>Row</TableCell>
              <TableCell>
                <Button size="icon-sm" aria-label="More">
                  …
                </Button>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>,
    )
    const pixels = (name: string) => parseFloat(style("table").getPropertyValue(`--${name}`))
    expect(page.getByRole("button", { name: "Small" }).element().getBoundingClientRect().height).toBeGreaterThanOrEqual(
      24,
    )
    expect(slot("table-row").getBoundingClientRect().height).toBe(pixels("row-height"))
    // What takes the click is an ::after that is larger than the mark.
    for (const name of ["checkbox", "switch"])
      for (const side of ["width", "height"] as const)
        expect(parseFloat(getComputedStyle(slot(name), "::after")[side]), `${name} ${side}`).toBeGreaterThanOrEqual(24)
  },
)
test("one number turns every corner, in every density", async () => {
  for (const [corner, density, radius] of [
    [1, "standard", "18px"],
    [0.5, "standard", "9px"],
    [0.5, "dense", "6px"],
    [0, "comfortable", "0px"],
  ] as const) {
    const screen = await render(
      <div style={{ "--corner": corner } as React.CSSProperties}>
        <div data-density={density}>
          <Button>Save</Button>
          <Badge>New</Badge>
          <Switch aria-label="On" />
        </div>
      </div>,
    )
    await settle()
    expect(style("button").borderRadius).toBe(radius)
    // A switch without any roundness would no longer look like one.
    expect(parseFloat(style("switch").borderRadius)).toBeGreaterThan(3)
    await screen.unmount()
  }
})
test("a corner of its own reaches the parts of a segmented control", async () => {
  await render(
    <div data-density="standard" style={{ "--corner": 0.5 } as React.CSSProperties}>
      <SegmentedControl aria-label="Range" defaultValue="a">
        <SegmentedControlItem value="a">A</SegmentedControlItem>
        <SegmentedControlItem value="b">B</SegmentedControlItem>
      </SegmentedControl>
    </div>,
  )
  await settle()
  expect([style("segmented-control").borderRadius, style("segmented-control-thumb").borderRadius]).toEqual([
    "9px",
    "5px",
  ])
})

const alpha = (name: string) => {
  const parts = style(name).backgroundColor.match(/\/ ([\d.]+)/)
  return parts ? parseFloat(parts[1]!) : 1
}
test("solid is all there, glass lets through what lies behind it, and only what floats is glass", async () => {
  for (const [material, isGlass] of [
    ["solid", false],
    ["glass", true],
  ] as const) {
    const screen = await render(
      <main data-material={material}>
        {popover}
        <Input aria-label="Name" />
      </main>,
    )
    await page.getByRole("button", { name: "Open" }).click()
    await settle()
    expect(alpha("popover-content") < 1).toBe(isGlass)
    expect(style("popover-content").backdropFilter).toMatch(
      isGlass ? /^saturate\(1\.1\) url\("#sedef-lens-[\d-]+"\) url\("#sedef-glass-light"\)$/ : /^none$/,
    )
    expect(style("input").backdropFilter).toBe("none")
    await screen.unmount()
  }
})
test("a dialog takes the theme and the material of what opens it, and the page keeps its own", async () => {
  await render(
    <main data-theme="own" data-material="glass">
      <Dialog>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent>
          <DialogTitle>Title</DialogTitle>
        </DialogContent>
      </Dialog>
    </main>,
  )
  await page.getByRole("button", { name: "Open" }).click()
  await settle()
  expect(slot("dialog-content").closest<HTMLElement>("[data-theme]")!.dataset).toMatchObject({
    theme: "own",
    material: "glass",
  })
  expect(alpha("dialog-content")).toBeLessThan(1)
})
const lenses = () => [...document.querySelectorAll("filter[id^=sedef-lens]")].map(({ id }) => id)
const Pane = ({ width = 200, className = "floating" }: { width?: number; className?: string }) => (
  <div ref={glass} data-testid="pane" className={className} style={{ width, height: 60, borderRadius: 20 }}>
    Text
  </div>
)
const pane = () => page.getByTestId("pane").element() as HTMLElement
test("a lens is ground to the size of its glass, again when that changes, shared by equals, and thrown away after", async () => {
  const screen = await render(
    <main data-material="glass">
      <Pane />
    </main>,
  )
  expect(lenses()).toEqual(["sedef-lens-200-60-20"])
  await screen.rerender(
    <main data-material="glass">
      <Pane width={300} />
    </main>,
  )
  await expect.poll(lenses).toEqual(["sedef-lens-300-60-20"])
  expect(getComputedStyle(pane()).backdropFilter).toContain("#sedef-lens-300-60-20")
  await screen.rerender(
    <main data-material="glass">
      <Pane width={300} />
      <div ref={glass} className="floating" style={{ width: 300, height: 60, borderRadius: 20 }} />
    </main>,
  )
  expect(lenses()).toHaveLength(1)
  await screen.unmount()
  expect(lenses()).toEqual([])
})
test("solid makes no lens, and gets one when it turns to glass", async () => {
  const screen = await render(
    <main data-material="solid">
      <Pane />
    </main>,
  )
  expect([lenses(), pane().dataset.lens, getComputedStyle(pane()).backdropFilter]).toEqual([[], undefined, "none"])
  await screen.rerender(
    <main data-material="glass">
      <Pane />
    </main>,
  )
  await expect.poll(lenses).toHaveLength(1)
})
const shines = () => getComputedStyle(pane()).borderImageSource.startsWith("url(")
test("light gathers on the rim of glass, and leaves with the glass", async () => {
  const screen = await render(
    <main data-material="glass">
      <Pane />
    </main>,
  )
  expect(shines()).toBe(true)
  await screen.rerender(
    <main data-material="solid">
      <Pane />
    </main>,
  )
  await expect.poll(shines).toBe(false)
})
test("glass lights up where it is pressed, and goes dark again", async () => {
  await render(
    <main data-material="glass">
      <Pane />
    </main>,
  )
  const touch = () => parseFloat(getComputedStyle(pane()).getPropertyValue("--touch"))
  const { left, top } = pane().getBoundingClientRect()
  pane().dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, clientX: left + 30, clientY: top + 20 }))
  await expect.poll(touch).toBe(1)
  expect(pane().style.getPropertyValue("--touch-at")).toBe("30px 20px")
  dispatchEvent(new PointerEvent("pointerup"))
  await expect.poll(touch).toBe(0)
})
const pours = () =>
  slot("popover-content")
    .getAnimations()
    .filter(({ id }) => id === "pour")
test("in glass a panel pours out of what opens it, back into it, and its lens has the corner it rests with", async () => {
  await render(
    <main data-material="glass" className="p-10">
      {popover}
    </main>,
  )
  await page.getByRole("button", { name: "Open" }).click()
  await expect.poll(() => pours().length).toBe(1)
  const [first] = (pours()[0]!.effect as KeyframeEffect).getKeyframes()
  expect(first).toMatchObject({ opacity: "0", borderRadius: "50%" })
  await settle()
  const { width, height } = slot("popover-content").getBoundingClientRect()
  const corner = Math.round(parseFloat(style("popover-content").borderRadius))
  await expect.poll(lenses).toEqual([`sedef-lens-${Math.round(width)}-${Math.round(height)}-${corner}`])
  await page.getByRole("button", { name: "Open" }).click()
  await expect.poll(() => slot("popover-content")).toBeNull()
})
test("a panel that has gone back stays gone when the material changes at that moment", async () => {
  await render(
    <main data-material="glass" className="p-10">
      {popover}
      <i data-testid="other" />
    </main>,
  )
  await page.getByRole("button", { name: "Open" }).click()
  await settle()
  const panel = slot("popover-content")
  // Held in the document after its way back has ended, as when it is kept mounted.
  const back = panel.animate({ opacity: [1, 0] }, { id: "pour", duration: 10, fill: "forwards" })
  await back.finished
  let turns = 0
  const { finished } = back
  Object.defineProperty(back, "finished", {
    get: () => {
      if (++turns > 50) throw new Error("It waits for what is over, again and again.")
      return finished
    },
  })
  page.getByTestId("other").element().setAttribute("data-material", "solid")
  await new Promise((done) => setTimeout(done, 50))
  expect(turns).toBe(0)
})
test("in solid, and with less motion, nothing pours", async () => {
  for (const [material, motion] of [
    ["solid", "no-preference"],
    ["glass", "reduce"],
  ] as const) {
    await features(["prefers-reduced-motion", motion])
    const screen = await render(<main data-material={material}>{popover}</main>)
    await page.getByRole("button", { name: "Open" }).click()
    await new Promise((done) => setTimeout(done, 60))
    expect(pours()).toEqual([])
    expect(slot("popover-content").dataset.pouring).toBeUndefined()
    await screen.unmount()
  }
})
test("a switch turns to glass only while it is held", async () => {
  await render(
    <main data-material="glass" className="p-10">
      <Switch aria-label="On" />
    </main>,
  )
  const clear = () => style("switch-thumb").backdropFilter.includes("#sedef-lens")
  expect(clear()).toBe(false)
  const { x, y, width, height } = slot("switch").getBoundingClientRect()
  const offset = (window.frameElement ?? document.documentElement).getBoundingClientRect()
  const mouse = (type: string) =>
    (cdp() as unknown as { send(method: string, params: object): Promise<unknown> }).send("Input.dispatchMouseEvent", {
      type,
      x: x + width / 2 + (window.frameElement ? offset.x : 0),
      y: y + height / 2 + (window.frameElement ? offset.y : 0),
      button: "left",
      clickCount: 1,
    })
  await mouse("mousePressed")
  await expect.poll(clear).toBe(true)
  await mouse("mouseReleased")
  await expect.poll(clear).toBe(false)
})
test("where the browser cannot bend light, glass is frosted", async () => {
  const real = Object.getOwnPropertyDescriptor(Navigator.prototype, "userAgentData")!
  Object.defineProperty(Navigator.prototype, "userAgentData", { configurable: true, get: () => undefined })
  onTestFinished(() => {
    Object.defineProperty(Navigator.prototype, "userAgentData", real)
  })
  await render(
    <main data-material="glass">
      <Pane />
    </main>,
  )
  expect(lenses()).toEqual([])
  expect(getComputedStyle(pane()).backdropFilter).toBe("blur(10px) saturate(2)")
  expect(getComputedStyle(pane()).backgroundColor).toMatch(/\/ 0\.7\)$/)
})
test("a strip that content passes under is glass too, and its lens does not depend on its width", async () => {
  await render(
    <main data-material="glass">
      <Pane className="veil sticky" />
    </main>,
  )
  expect(getComputedStyle(pane(), "::before").backdropFilter).toContain("#sedef-lens-1-60-0")
  expect(getComputedStyle(pane()).backdropFilter).toBe("none")
})
test("text on glass is stronger than on the page, also where a part of it is dark", async () => {
  await render(
    <main data-material="glass">
      <p data-testid="page" className="text-muted-foreground">
        Page
      </p>
      <div className="floating">
        <p data-testid="light" className="text-muted-foreground">
          Light
        </p>
      </div>
      <div className="dark">
        <div className="floating">
          <p data-testid="dark" className="text-muted-foreground">
            Dark
          </p>
        </div>
      </div>
      <section data-material="solid">
        <div className="floating">
          <p data-testid="solid" className="text-muted-foreground">
            Solid
          </p>
        </div>
      </section>
    </main>,
  )
  const lightness = (id: string) => {
    const [r, g, b] = getComputedStyle(page.getByTestId(id).element())
      .color.match(/[\d.]+/g)!
      .map(Number)
    const sum = r! + g! + b!
    return sum > 3 ? sum / 765 : sum / 3
  }
  expect(lightness("light")).toBeLessThan(lightness("page") - 0.05)
  expect(lightness("dark")).toBeGreaterThan(0.8)
  expect(lightness("solid")).toBeCloseTo(lightness("page"), 2)
})
test.each([
  ["prefers-reduced-transparency", "reduce"],
  ["prefers-contrast", "more"],
] as const)("glass turns solid with %s: %s", async (name, value) => {
  await features([name, value])
  await render(<main data-material="glass">{popover}</main>)
  await page.getByRole("button", { name: "Open" }).click()
  await settle()
  expect([alpha("popover-content"), style("popover-content").backdropFilter]).toEqual([1, "none"])
})
test("a field has an edge only for whoever asks for more contrast", async () => {
  await render(<Input aria-label="Name" />)
  expect(style("input").borderTopColor).toBe("rgba(0, 0, 0, 0)")
  await features(["prefers-contrast", "more"])
  await settle()
  expect(style("input").borderTopColor).toBe("rgb(133, 138, 150)")
})
test("a solid theme inside a page of glass stays solid, and so does what it opens", async () => {
  const css = themeCss("calm", defineTheme({ brand: "#1d5fae", material: "solid" }))
  await render(
    <main data-material="glass">
      <style>{css}</style>
      <section data-theme="calm">{popover}</section>
    </main>,
  )
  await page.getByRole("button", { name: "Open" }).click()
  await settle()
  expect(alpha("popover-content")).toBe(1)
  expect(style("popover-content").getPropertyValue("--brand")).toBe("#1d5fae")
})
test("what is open changes with the part it was opened from", async () => {
  const css = themeCss("calm", defineTheme({ brand: "#1d5fae", material: "glass" }))
  const screen = (theme?: string) => (
    <main>
      <style>{css}</style>
      <section data-theme={theme} data-density={theme && "dense"}>
        {popover}
      </section>
    </main>
  )
  const { rerender } = await render(screen())
  await page.getByRole("button", { name: "Open" }).click()
  await settle()
  const look = () => [style("popover-content").getPropertyValue("--brand"), alpha("popover-content") < 1]
  const before = look()
  await rerender(screen("calm"))
  await settle()
  expect(look()).toEqual(["#1d5fae", true])
  await rerender(screen())
  await settle()
  expect(look()).toEqual(before)
})
test("data-material on the element of a theme comes before that of the theme", async () => {
  const css = themeCss("clear", defineTheme({ material: "glass" }))
  await render(
    <main data-theme="clear" data-material="solid">
      <style>{css}</style>
      {popover}
    </main>,
  )
  await page.getByRole("button", { name: "Open" }).click()
  await settle()
  expect(alpha("popover-content")).toBe(1)
})
test("a theme is dark inside a dark page, and its glass is as clear as the text on it allows", async () => {
  const theme = defineTheme({ brand: "#b4532a", material: "glass" })
  await render(
    <div className="dark">
      <style>{themeCss("warm", theme)}</style>
      <main data-theme="warm">
        <Input aria-label="Name" />
      </main>
    </div>,
  )
  expect(style("input").getPropertyValue("--popover")).toBe(theme.dark.popover)
  expect(style("input").getPropertyValue("--on-glass")).toBe("1")
  expect(style("input").getPropertyValue("--glass-opacity")).toBe(theme.dark["glass-opacity"])
})
