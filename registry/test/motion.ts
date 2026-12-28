import { afterEach, beforeEach, expect } from "vitest"
import { cdp } from "vitest/browser"
import { settle } from "./animations"

export const devtools = () => cdp() as unknown as { send(method: string, params: object): Promise<unknown> }
/** Whether the person asks for less motion: "reduce", "no-preference" or "". */
export const motion = (value: string) =>
  devtools().send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value }] })

/** Slow enough for a busy computer, which skips frames, to see the places in between. */
export function slowly() {
  beforeEach(async () => {
    await devtools().send("Animation.enable", {})
    await devtools().send("Animation.setPlaybackRate", { playbackRate: 0.4 })
  })
  afterEach(async () => {
    await devtools().send("Animation.setPlaybackRate", { playbackRate: 1 })
    await motion("")
  })
}

export const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot=${name}]`)!
export const frame = () => new Promise(requestAnimationFrame)
const seen = new WeakSet<Animation>()
/** Moves every animation on by one small step, always the same. A busy computer skips frames, and would skip the places in between with them. */
export function step() {
  for (const animation of document.getAnimations()) {
    const end = animation.effect?.getComputedTiming().endTime
    if (animation.timeline !== document.timeline || typeof end !== "number" || end === Infinity) continue
    const now = seen.has(animation) ? Number(animation.currentTime) + 8 : 0
    seen.add(animation)
    animation.pause()
    if (now < end) animation.currentTime = now
    else animation.finish()
  }
}

/** Runs a change and returns the value of every frame until everything is at rest. */
export async function watch(read: () => number, change: () => unknown) {
  await settle()
  const values = [read()]
  // Reads while the change is still on its way, because the first frames can be over by its end.
  let changing = true
  const changed = Promise.resolve(change()).finally(() => {
    changing = false
  })
  for (let still = 0; (changing || still < 10) && values.length < 600;) {
    await frame()
    step()
    values.push(read())
    still = values.at(-1) === values.at(-2) && document.getAnimations().length === 0 ? still + 1 : 0
  }
  await changed
  return values
}
/** It ends somewhere else, and passes through places in between. */
export function expectSmooth(values: number[]) {
  const [first, last] = [values[0]!, values.at(-1)!]
  expect(Math.abs(first - last)).toBeGreaterThan(0.01)
  const between = values.filter((value) => value > Math.min(first, last) && value < Math.max(first, last))
  expect(new Set(between).size, `${values}`).toBeGreaterThan(2)
}
