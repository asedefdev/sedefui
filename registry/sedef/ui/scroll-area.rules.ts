import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "scroll-area",
  title: "Scroll Area",
  kind: "component",
  group: "Display",
  version: "0.1.0",
  tier: "free",
  summary: "A part of the page that scrolls by itself. Its bar says where you are, and marks what is worth going to.",
  keywords: [
    "scrollbar",
    "custom scrollbar",
    "scroll container",
    "overflow",
    "scroll position",
    "minimap",
    "annotated scrollbar",
  ],
  useWhen: [
    "A long list stands in a panel of its own height.",
    "People lose their place in it. Pass place, and the bar says the month or the letter they are at.",
    "A few rows need somebody, such as disputed payments. Pass marks.",
  ],
  avoidWhen: [
    { when: "The whole page scrolls.", use: "Leave that to the browser." },
    { when: "There are thousands of rows with columns.", use: "Data Table. It only draws the rows in view." },
  ],
  parts: [
    {
      name: "ScrollArea",
      description:
        "A part of the page that scrolls by itself. Its bar says where you are, and marks what is worth going to.",
    },
  ],
  variants: [
    {
      prop: "place",
      value: "(top) => monthAt(top)",
      meaning: "What stands at the top of the view. It is shown beside the bar while somebody scrolls.",
    },
    {
      prop: "marks",
      value: '[{ id: "p12", at: 0.4, label: "Loire Emballages, disputed" }]',
      meaning: "Places worth going to. Only the few that somebody has to look at.",
    },
    { prop: "viewportRef", value: "ref", meaning: "What scrolls, for a list that only draws the rows in view." },
  ],
  accessibility: [
    "label names the area. Tab reaches it, and the arrow keys, Page Up and Page Down scroll it.",
    "Each mark is a button with its label as the name.",
    "A mark only shows the way. Say in the row itself what is wrong with it.",
  ],
  examples: [
    {
      title: "Payments of a year, with the disputed ones marked",
      kind: "good",
      code: `import { ScrollArea } from "@/components/ui/scroll-area"

type Payment = { id: string; month: string; supplier: string; isDisputed: boolean }
const row = 44

export function Payments({ all }: { all: Payment[] }) {
  return (
    <ScrollArea
      label="Payments"
      className="h-80"
      place={(top) => all[Math.round(top / row)]?.month ?? ""}
      marks={all.flatMap((one, index) => one.isDisputed ? [{ id: one.id, at: (index + 0.5) / all.length, label: \`\${one.supplier}, disputed\` }] : [])}
    >
      <ul>{all.map((one) => <li key={one.id} className="flex h-11 items-center">{one.supplier}</li>)}</ul>
    </ScrollArea>
  )
}`,
    },
    {
      title: "A height that is not from the scale",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { ScrollArea } from "@/components/ui/scroll-area"

export function Notes({ text }: { text: string }) {
  return <ScrollArea label="Notes" className="h-[437px]">{text}</ScrollArea>
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme"],
  screen: { unavailable: "How long a list may get on the screen is up to the app." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})
