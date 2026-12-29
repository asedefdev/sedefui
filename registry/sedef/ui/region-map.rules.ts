import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "region-map",
  title: "Region Map",
  kind: "component",
  group: "Numbers",
  version: "0.1.0",
  tier: "pro",
  summary:
    "Which region is ahead, and which is behind. The map and its ranked list are one thing, and a small region can be hit as easily as a large one.",
  keywords: [
    "choropleth",
    "tile map",
    "province map",
    "country map",
    "geography",
    "regional sales",
    "ranking",
    "territory",
    "map chart",
  ],
  useWhen: [
    "The numbers belong to the regions of one country, and people know them by their place.",
    "People want to compare one region with its neighbors and with the whole ranking.",
  ],
  avoidWhen: [
    { when: "Exact places, streets or distances matter.", use: "A map service." },
    {
      when: "There are fewer than eight regions, or people do not think of them as places.",
      use: "Table, sorted by the number.",
    },
    { when: "The regions hold smaller ones.", use: "Tree List." },
  ],
  parts: [
    {
      name: "RegionMap",
      description: "The number of the chosen region, the map, and the list. Both halves follow the same value.",
    },
  ],
  variants: [
    {
      prop: "tiles",
      value: "code, name, x and y",
      meaning:
        "The shape of the country comes from you, one tile for each region, near where it lies. Every second row is moved by half a tile.",
    },
    {
      prop: "measures[].isSum",
      value: "true",
      meaning:
        "The values can be added up, and the share of a region is said. Without it the middle one is said, because days or percentages have no sum.",
    },
    {
      prop: "measures[].values",
      value: "undefined for a region",
      meaning: "Nobody knows it. It is almost without ink and stands last in the list.",
    },
    { prop: "measures", value: "two or three", meaning: "The tiles stay, and their ink changes." },
  ],
  accessibility: [
    "The map is a radio group: Tab reaches it once, and the arrow keys go to the nearest neighbor that way.",
    "The list next to it holds the same choice, with room for a finger.",
    "A map is not turned around in a language that is read from the right.",
    "One ink, so nothing depends on telling colors apart. Every tile says its name and its number.",
  ],
  examples: [
    {
      title: "Sales by province",
      kind: "good",
      code: `import * as React from "react"
import { RegionMap, type RegionMapLabels, type RegionTile } from "@/components/ui/region-map"

const euro = new Intl.NumberFormat("en-GB", { style: "currency", currency: "EUR", notation: "compact" })
const labels: RegionMapLabels = {
  rank: ({ name, rank, count }) => \`\${name}, number \${rank} of \${count}\`, share: ({ share, all }) => \`\${share} of \${all}\`, middle: (value) => \`the middle is \${value}\`,
  none: "not known", measure: "What the map shows", map: "As a map", list: "By rank",
}

export function Sales({ provinces, sales }: { provinces: RegionTile[]; sales: Record<string, number> }) {
  const [at, setAt] = React.useState("34")
  return (
    <RegionMap
      label="Türkiye by province" tiles={provinces} labels={labels} locale="en-GB" value={at} onValueChange={setAt}
      measures={[{ id: "sales", name: "Sales", format: (value) => euro.format(value), values: sales, isSum: true }]}
    />
  )
}`,
    },
    {
      title: "Blue for the sea of sales",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { RegionMap, type RegionMapProps } from "@/components/ui/region-map"

export function Sales(props: RegionMapProps) {
  return <RegionMap {...props} className="bg-sky-100" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "rolling-number", "segmented-control"],
  lib: ["ink", "plate", "rove"],
  screen: {
    parts: [
      {
        name: "RegionMap",
        children: "none",
        events: ["choose"],
        props: {
          label: {
            type: "text",
            required: true,
            maxLength: 80,
            description: "What is shown, such as Türkiye by province.",
          },
          source: {
            type: "source",
            required: true,
            description: "The regions, their places and their numbers. The app decides which ones the user may see.",
          },
          chosen: { type: "text", description: "The code of the region that is looked at." },
        },
      },
    ],
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})
