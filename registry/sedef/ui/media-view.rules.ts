import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "media-view",
  title: "Media View",
  kind: "component",
  group: "Display",
  version: "0.1.2",
  tier: "free",
  summary:
    "Scans and pictures, looked at closely. What was read from them stands beside, and a press goes to the place it was read from.",
  keywords: [
    "image viewer",
    "document viewer",
    "zoom",
    "lightbox",
    "gallery",
    "scan",
    "pdf page",
    "photo viewer",
    "pan and zoom",
    "pdf viewer",
  ],
  useWhen: [
    "People have to see for themselves that a number stands on the paper it was read from.",
    "A scan has several pages, some of them turned, and small print.",
    "A photo shows damage or a delivery, and one place on it matters.",
  ],
  avoidWhen: [
    { when: "People correct what was read, field by field.", use: "Document Check." },
    { when: "The picture only has to be seen, not looked at closely.", use: "An image with an alt text." },
    { when: "Files are listed to be opened.", use: "Item List." },
  ],
  parts: [
    {
      name: "MediaView",
      description:
        "Scans and pictures, looked at closely. What was read from them stands beside, and a press goes to the place it was read from.",
    },
  ],
  variants: [
    {
      prop: "pages",
      value: '[{ id: "1", name: "Invoice", width: 2480, height: 3508, view: <img … /> }]',
      meaning:
        "view fills the size of the page. Leave it out while the page is loading. thumbnail is something lighter for the small picture.",
    },
    {
      prop: "places",
      value:
        '[{ id: "total", name: "Total", value: "€48,210.00", page: "1", x: 1650, y: 2280, width: 590, height: 100 }]',
      meaning: "What was read, and its box on the page, in the measure of the page.",
    },
    {
      prop: "place",
      value: '"total"',
      meaning: "With onPlaceChange, the app says what is looked at, such as the field of a form that has the focus.",
    },
    { prop: "className", value: '"[--media-height:40rem]"', meaning: "How high the stage is." },
  ],
  accessibility: [
    "The stage is reached with Tab. Plus and minus zoom, 0 shows the whole page, the arrow keys move and R turns. Page Up and Page Down go to another page, Home and End to the first and the last. labels.keys says so.",
    "The wheel scrolls the page around it. It zooms only with Ctrl or a pinch, so nobody gets stuck in it.",
    "Give an <img> in view an alt text that says what is on the page. What was read from it stands beside it as text.",
  ],
  examples: [
    {
      title: "The papers of an invoice",
      kind: "good",
      code: `import { type MediaPlace, MediaView } from "@/components/ui/media-view"

const labels = {
  keys: "Plus and minus zoom, 0 shows the whole page, the arrow keys move, R turns. Page Up, Page Down, Home and End change the page.",
  smaller: "Smaller",
  larger: "Larger",
  whole: "See the whole page",
  turn: "Turn",
  pages: "Pages",
  places: "What was read",
}

export function Papers({ scans, read }: { scans: { id: string; name: string; src: string; width: number; height: number }[]; read: MediaPlace[] }) {
  return (
    <MediaView
      label="Papers of RE 20931"
      pages={scans.map((one) => ({ ...one, view: <img src={one.src} alt={one.name} className="size-full" /> }))}
      places={read}
      labels={labels}
      locale="en"
    />
  )
}`,
    },
    {
      title: "Buttons built by hand under it",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { type MediaPage, MediaView } from "@/components/ui/media-view"

const labels = {
  keys: "Plus and minus zoom, 0 shows the whole page, the arrow keys move, R turns. Page Up, Page Down, Home and End change the page.",
  smaller: "Smaller",
  larger: "Larger",
  whole: "See the whole page",
  turn: "Turn",
  pages: "Pages",
  places: "What was read",
}

export function Papers({ pages, download }: { pages: MediaPage[]; download: () => void }) {
  return (
    <div>
      <MediaView label="Papers" pages={pages} labels={labels} locale="en" />
      <button onClick={download}>Download</button>
    </div>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["cn"],
  registryDependencies: ["button", "theme"],
  lib: ["plate", "rove", "use-size"],
  screen: { unavailable: "It needs the scans of the app and the exact place of every value on them." },
  changelog: [
    {
      version: "0.1.2",
      notes: "On a phone with much larger text, its buttons go on in a second line instead of reaching past the edge.",
    },
    {
      version: "0.1.1",
      notes: "Home and End go to the first and the last page, and Page Up and Page Down to the one before and after.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})
