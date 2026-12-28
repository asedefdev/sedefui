import { afterEach, expect, test } from "vitest"
import { cdp } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { Button } from "./ui/button"
import { Dialog, DialogBody, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog"

const devtools = () => cdp() as unknown as { send(method: string, params: object): Promise<unknown> }
const media = (name = "", value = "") =>
  devtools().send("Emulation.setEmulatedMedia", { features: name ? [{ name, value }] : [] })
afterEach(async () => {
  await devtools().send("Animation.setPlaybackRate", { playbackRate: 1 })
  document.documentElement.removeAttribute("style")
  await media()
})

const mark = () => document.querySelector(".agent-mark")!
const line = () => getComputedStyle(mark(), "::before")
const example = (on: boolean) => (
  <div className="agent-mark" data-agent-mark={on ? "on" : "off"} style={{ height: 40, marginInlineStart: 40 }}>
    Suggested
  </div>
)
const running = () =>
  document.getAnimations().filter((animation) => (animation.effect as KeyframeEffect).pseudoElement === "::before")

test("it fades in within 200ms, and stays", async () => {
  await render(example(true))
  expect(running().map((animation) => animation.effect!.getComputedTiming().duration)).toEqual([200])
  await settle()
  expect(line().opacity).toBe("1")
  expect(running()).toEqual([])
})
test("it fades within 200ms once a person has looked", async () => {
  const screen = await render(example(true))
  await settle()
  // Slow, so that a busy computer does not miss it.
  await devtools().send("Animation.enable", {})
  await devtools().send("Animation.setPlaybackRate", { playbackRate: 0.1 })
  await screen.rerender(example(false))
  expect(line().opacity).not.toBe("0")
  expect(running().map((animation) => animation.effect!.getComputedTiming().duration)).toEqual([200])
  await settle()
  expect(line().opacity).toBe("0")
})
test("it takes no room and leaves the text alone", async () => {
  await render(example(true))
  const { width, height } = mark().getBoundingClientRect()
  expect(line().position).toBe("absolute")
  expect([line().width, parseFloat(line().height)]).toEqual(["3px", height])
  expect(width).toBe(mark().parentElement!.getBoundingClientRect().width - 40)
})
test("it does not move for people who ask for less motion", async () => {
  await media("prefers-reduced-motion", "reduce")
  await render(example(true))
  expect(running()).toEqual([])
  expect(line().opacity).toBe("1")
})
test("it is a plain line in forced colors", async () => {
  await media("forced-colors", "active")
  await render(example(true))
  await settle()
  expect(line().backgroundImage).toBe("none")
  expect(line().borderInlineStartStyle).toBe("solid")
})
test("a brand changes spacing, type and icons on :root, and the components follow", async () => {
  await render(
    <>
      <Button>Save</Button>
      <Dialog open>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invite</DialogTitle>
          </DialogHeader>
          <DialogBody>Text</DialogBody>
        </DialogContent>
      </Dialog>
    </>,
  )
  const read = () => [
    getComputedStyle(document.querySelector("[data-slot=button]")!).fontSize,
    getComputedStyle(document.querySelector("[data-slot=button]")!).columnGap,
    getComputedStyle(document.querySelector("[data-slot=dialog-body]")!).paddingInlineStart,
  ]
  expect(read()).toEqual(["14px", "6px", "24px"])
  document.documentElement.style.setProperty("--text-sm", "1rem")
  document.documentElement.style.setProperty("--spacing", "0.3125rem")
  document.documentElement.style.setProperty("--space-section", "2rem")
  await settle()
  expect(read()).toEqual(["16px", "7.5px", "32px"])
})
