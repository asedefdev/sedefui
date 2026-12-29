import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "place-map",
  title: "Place Map",
  kind: "component",
  group: "Data",
  version: "0.1.0",
  tier: "pro",
  summary:
    "The plan of a hall, drawn from data. Every place fills up to its level, a search leaves only the places that hold it, and what lies in one is pulled to another.",
  keywords: [
    "warehouse map",
    "floor plan",
    "storage locations",
    "bin locations",
    "shelf",
    "rack",
    "seat map",
    "stock",
    "occupancy",
    "yard",
    "parking",
  ],
  useWhen: [
    "Somebody asks where something lies, or where there is still room, in a hall, a yard or a store.",
    "Things are moved from one place to another, and the place has only so much room.",
  ],
  avoidWhen: [
    { when: "The places are regions of a country.", use: "Region Map." },
    { when: "Only the amounts matter, and not where they are.", use: "Ranking or Data Table." },
    { when: "Work goes from one state to the next.", use: "Board." },
    { when: "There are more than about two thousand places.", use: "One Place Map for each hall or floor." },
  ],
  parts: [
    {
      name: "PlaceMap",
      description:
        "The plan of a hall, drawn from data. How full a place is can be seen from afar, and what lies in it is pulled to another one. The app gives the boxes of the places in any measure, such as meters, and onMove tells it what goes where.",
    },
  ],
  variants: [
    { prop: "places", value: "closed", meaning: "Nothing can be put there. The reason is said when it is reached." },
    { prop: "marks", value: "[…]", meaning: "Gates, offices and the names of rows. They help to find the way." },
    { prop: "onMove", value: "undefined", meaning: "The plan can only be read." },
    {
      prop: "proposal",
      value: '{ "pallet-7": "C07" }',
      meaning:
        "What an agent would put where. Each place shows the level that would come, and each thing has a button that takes it, which calls onMove. The agent and its reason stand above the plan, with one button of the app that takes them all. Leave out what a person has placed. The labels coming and goes belong to it.",
    },
    {
      prop: "labels.empty",
      value: "(place) => …",
      meaning:
        "What an empty place says may depend on it, because nothing at a gate means something else than nothing on a shelf.",
    },
  ],
  accessibility: [
    "The arrow keys go to the nearest place in their direction, and the plan is one stop for Tab.",
    "Enter lifts something, the arrow keys carry it, Enter puts it down, and Escape leaves it where it is. A press on it and then on a place does the same, for gloves.",
    "What will happen is said in words before it is let go, also when there is no room.",
    "What is proposed is said in words at its place, and each button that takes it has the name of the thing in it.",
    "When something is lifted, the place where it would go comes into sight, or the nearest one with room.",
    "Every place has its name and its level in words. The darkness only repeats them.",
    "The plan is not turned around from right to left, because the hall is not. Everything beside it is.",
    "On a narrow screen the plan is drawn larger, so that a finger hits a place, and is moved by hand.",
  ],
  examples: [
    {
      title: "Where there is room in a hall",
      kind: "good",
      code: `import * as React from "react"
import { type MapItem, type MapPlace, PlaceMap, type PlaceMapLabels } from "@/components/ui/place-map"

const labels: PlaceMapLabels = {
  search: "Find a product or a place",
  clear: "Clear the search",
  room: (free, all) => \`\${free} of \${all} places have room\`,
  hint: "Press a place to see what lies there.",
  found: (places, items) => \`\${items} pallets in \${places} places\`,
  none: "Nothing here is called that",
  count: (items) => \`\${items} pallets\`,
  level: (used, capacity) => \`\${used} of \${capacity} pallets\`,
  empty: "There is room for four pallets.",
  back: "All places",
  move: "Lifts it. Then the arrow keys go to a place, and Enter puts it there.",
  where: "Where does it go?",
  after: (place, used, capacity) => \`To \${place}, which then has \${used} of \${capacity}\`,
  full: (place) => \`\${place} is full\`,
  cancel: "Leave it there",
  keys: "The arrow keys go from place to place.",
  larger: "Larger",
  smaller: "Smaller",
}

export function Hall({ places, items, move }: { places: MapPlace[]; items: MapItem[]; move: (item: string, place: string) => void }) {
  const [place, setPlace] = React.useState<string | null>(null)
  return (
    <PlaceMap
      label="Hall 2"
      size={{ width: 48, height: 27 }}
      places={places}
      items={items}
      value={place}
      onValueChange={setPlace}
      onMove={move}
      labels={labels}
    />
  )
}`,
    },
    {
      title: "A raw field beside it",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { PlaceMap, type PlaceMapProps } from "@/components/ui/place-map"

export function Hall({ find, ...props }: PlaceMapProps & { find: (text: string) => void }) {
  return (
    <div>
      <input aria-label="Find" onChange={(event) => find(event.target.value)} />
      <PlaceMap {...props} />
    </div>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["cn"],
  registryDependencies: ["button", "rolling-number", "theme"],
  lib: ["carry", "ink", "names", "plan", "plate", "pull", "use-size"],
  screen: { unavailable: "The plan of the hall comes from the app. An agent may name a place in its answer." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})
