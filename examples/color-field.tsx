"use client"

import * as React from "react"
import { ColorField, type ColorFieldLabels } from "@/registry/sedef/ui/color-field"

const labels: ColorFieldLabels = {
  pick: "Pick a color",
  area: "Strength and lightness",
  areaAt: (strength, lightness) => `Strength ${strength}, lightness ${lightness}`,
  hue: "Hue",
  readable: (ratio) => `White words can be read on it, ${ratio} to 1`,
  unreadable: (ratio) => `White words are hard to read on it, ${ratio} to 1`,
  readableArea: "White words can be read here",
  wrong: "This is not a color such as #1d5fae",
}

/** The head of every letter takes the color. Pull it into the light, or type #f0a020. */
export function ColorFieldExample() {
  const [color, setColor] = React.useState("#1d5fae")
  return (
    <div className="grid w-full max-w-md grid-cols-1 gap-(--space-section) rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <div
        style={{ backgroundColor: color || undefined }}
        className="flex h-28 items-end justify-between gap-4 rounded-2xl bg-bed p-4 transition-colors duration-200 motion-reduce:transition-none"
      >
        <p className={color ? "text-lg leading-tight font-semibold text-white" : "text-lg leading-tight font-semibold"}>
          Nordlicht Energie
        </p>
        <p className={color ? "text-sm text-white" : "text-sm"}>Invoice 2048</p>
      </div>
      <ColorField
        label="Color of your letters"
        value={color}
        onValueChange={setColor}
        locale="en"
        labels={labels}
        help="The color of your company, as in your logo"
      />
    </div>
  )
}
