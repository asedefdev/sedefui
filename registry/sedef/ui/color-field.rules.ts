import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "color-field",
  title: "Color Field",
  kind: "component",
  group: "Input",
  version: "0.1.0",
  tier: "free",
  summary:
    "Chooses a color, typed or felt out. It says whether words can be read on it, and offers the nearest color where they can.",
  keywords: [
    "color picker",
    "colour picker",
    "hex",
    "corporate color",
    "hue",
    "saturation",
    "contrast",
    "wcag",
    "readable text",
  ],
  useWhen: [
    "A customer or a company brings its own color, for letters, pages or a sign-in screen.",
    "Words will stand on the color, and somebody without an eye for it has to see whether they can be read.",
  ],
  avoidWhen: [
    { when: "There are only a few colors to choose from.", use: "Radio Group, with a name for each." },
    { when: "The color stands for a kind or a status.", use: "Words. Status Badge says it." },
  ],
  parts: [
    {
      name: "ColorField",
      description:
        "Chooses a color, such as that of a company. It says whether words can be read on it, and offers the nearest color where they can.",
    },
  ],
  variants: [
    {
      prop: "words",
      value: '"#14161b"',
      meaning:
        "The color of the words that will stand on it. They are white unless you say otherwise. The sample, the sentence and the line in the area follow it.",
    },
    {
      prop: "value",
      value: '"#1d5fae"',
      meaning:
        "Always six digits after the sign, however it was typed. Empty while there is none, and also when what stands there is not a color.",
    },
    { prop: "error", value: '"In your letters red means a reminder"', meaning: "This color cannot be." },
  ],
  accessibility: [
    "label names the field, and what can be read on the color is read out with it.",
    "The area and the bar are sliders. The arrow keys change them by one, and with Shift by ten.",
    "Whether words can be read is counted as in WCAG 2, level AA, which asks for 4.5 to 1.",
  ],
  examples: [
    {
      title: "The color of a company",
      kind: "good",
      code: `import * as React from "react"
import { ColorField } from "@/components/ui/color-field"

const labels = {
  pick: "Pick a color",
  area: "Strength and lightness",
  areaAt: (strength: number, lightness: number) => \`Strength \${strength}, lightness \${lightness}\`,
  hue: "Hue",
  readable: (ratio: string) => \`White words can be read on it, \${ratio} to 1\`,
  unreadable: (ratio: string) => \`White words are hard to read on it, \${ratio} to 1\`,
  readableArea: "White words can be read here",
  wrong: "This is not a color such as #1d5fae",
}

export function Letters() {
  const [color, setColor] = React.useState("#1d5fae")
  return (
    <ColorField label="Color of your letters" value={color} onValueChange={setColor} locale="en" labels={labels} />
  )
}`,
    },
    {
      title: "A color that nobody can name",
      kind: "bad",
      violates: "field-label",
      code: `import { ColorField, type ColorFieldProps } from "@/components/ui/color-field"
import { Input } from "@/components/ui/input"

export function Letters(props: ColorFieldProps) {
  return (
    <form>
      <ColorField {...props} />
      <Input placeholder="#000000" />
    </form>
  )
}`,
    },
  ],
  checks: ["field-label"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["field", "popover", "theme"],
  lib: ["color", "draw", "pull", "shaped-input", "use-field-value"],
  screen: { unavailable: "Its sentences are functions. For one of a few colors, use Radio Group." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})
