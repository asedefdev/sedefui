import type * as React from "react"
import { expect, test } from "vitest"
import { render } from "vitest-browser-react"
import { densities } from "../sedef/theme.tokens"
import { settle } from "./animations"
import { slot } from "./motion"

/** A bed with a plate in it: what it is, how it is drawn, and where the two are. */
export type Lying = [name: string, example: React.ReactNode, find: () => (HTMLElement | Element | null)[]]
export const under = (name: string) => slot(name).querySelector<HTMLElement>("[data-under]")!

/** The corner of a plate runs parallel to the corner of the bed it lies in, at every density. */
export function testParallel(cases: Lying[]) {
  test.each(densities.flatMap((density) => cases.map((entry) => [density, ...entry] as const)))(
    "%s: the plate of the %s runs parallel to its bed",
    async (density, _, example, find) => {
      await render(
        <div data-density={density} className="w-80">
          {example}
        </div>,
      )
      await settle()
      const [bed, plate] = find() as [HTMLElement, HTMLElement]
      const [outer, inner] = [bed.getBoundingClientRect(), plate.getBoundingClientRect()]
      // The limit has no padding, because its plate is placed by its edges.
      const inset = parseFloat(getComputedStyle(bed).paddingTop) || inner.top - outer.top
      expect(inset).toBeGreaterThanOrEqual(2)
      expect(inner.left - outer.left).toBeCloseTo(inset, 0)
      expect(inner.top - outer.top).toBeCloseTo(inset, 0)
      expect(parseFloat(getComputedStyle(plate).borderTopLeftRadius)).toBeCloseTo(
        parseFloat(getComputedStyle(bed).borderTopLeftRadius) - inset,
        1,
      )
    },
  )
}
