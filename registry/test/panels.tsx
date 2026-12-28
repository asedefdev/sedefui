import type * as React from "react"
import { expect, test } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "./animations"

export const height = (slot: string) =>
  getComputedStyle(document.querySelector(`[data-slot=${slot}]`)!).getPropertyValue("--control-height")
export const opener = () => page.elementLocator(document.querySelector<HTMLElement>("main button")!)

/** What opens stands at the end of the page, outside the part of the screen it belongs to, and is still as tight as that part. */
export function testPanels(panels: Record<string, [slot: string, element: React.ReactElement]>) {
  test.each(Object.keys(panels))(
    "%s is as tight as the place it is opened from, from its first moment",
    async (name) => {
      const [slot, element] = panels[name]!
      await render(<main data-density="compact">{element}</main>)
      const first = new Promise<string>((resolve) => {
        new MutationObserver((_, observer) => {
          if (document.querySelector(`[data-slot=${slot}]`)) {
            observer.disconnect()
            requestAnimationFrame(() => resolve(height(slot)))
          }
        }).observe(document.body, { childList: true, subtree: true })
      })
      await opener().click()
      expect(await first).toBe("28px")
    },
  )
  test.each(Object.keys(panels))("%s follows again each time it opens", async (name) => {
    const [slot, element] = panels[name]!
    const at = (density?: string) => (
      <main>
        <div data-density={density}>{element}</div>
      </main>
    )
    const screen = await render(at("compact"))
    for (const [density, size] of [
      ["compact", "28px"],
      ["comfortable", "44px"],
      [undefined, "36px"],
    ] as const) {
      await screen.rerender(at(density))
      await opener().click()
      await expect.poll(() => document.querySelector(`[data-slot=${slot}][data-open]`)).toBeTruthy()
      await expect.poll(() => height(slot)).toBe(size)
      await userEvent.keyboard("{Escape}")
      await expect.poll(() => document.querySelector(`[data-slot=${slot}][data-open]`)).toBeNull()
      await settle()
    }
  })
}
