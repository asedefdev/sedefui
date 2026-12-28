import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "chart",
  title: "Chart",
  kind: "component",
  group: "Display",
  version: "0.1.0",
  tier: "free",
  summary:
    "Bars over time, against the time before. A plate lies under the part the screen is about, and people pull it to change that.",
  keywords: ["bar chart", "graph", "time series", "range brush", "zoom", "comparison", "trend", "report", "dashboard"],
  useWhen: [
    "An amount changes over time, and people want to see when.",
    "The rest of the screen is about a part of that time, and people choose which.",
    "An agent has something to say about one day, week or month.",
  ],
  avoidWhen: [
    { when: "Only the latest number matters.", use: "Indicators." },
    { when: "The parts are places, teams or products inside one another.", use: "Tree List." },
    { when: "People look up exact numbers of many records.", use: "Data Table." },
    {
      when: "Two amounts of a different kind are compared.",
      use: "Two charts, one over the other. One chart has one scale.",
    },
  ],
  parts: [
    {
      name: "Chart",
      description:
        "The bars, the plate, the line above that says what the pointer is on, and the button that shows the same numbers as a table. Its height grows with className, such as h-full.",
    },
    {
      name: "ChartNote",
      description: "A mark over one bar that opens what is worth knowing about it. Put a Button in it that acts on it.",
    },
  ],
  variants: [
    {
      prop: "range",
      value: "[from, to]",
      meaning:
        "The plate lies under these bars, without the last. Leave it out when nothing else on the screen depends on the time.",
    },
    {
      prop: "pending",
      value: "true",
      meaning: "New numbers are on their way. The old bars stay, faded, and light passes.",
    },
    {
      prop: "empty",
      value: "text",
      meaning: "There are no bars. Say why, or that they could not be loaded, with a Button that tries again.",
    },
  ],
  accessibility: [
    "The two edges of the plate are sliders with names. The arrow keys move them, and each says its bar and its number.",
    "The table holds every number the plate covers, so nobody depends on the picture.",
    "Bars are ink, not colors. What it is compared with is softer and wider, so the two differ without color.",
    "In a page that reads from right to left, wrap the app in DirectionProvider from Base UI and set dir. Time then runs from right to left, too.",
  ],
  examples: [
    {
      title: "Revenue by week, with a note from the agent",
      kind: "good",
      code: `import { Button } from "@/components/ui/button"
import { Chart, type ChartBar, ChartNote, type ChartRange } from "@/components/ui/chart"

const short = new Intl.NumberFormat("en", { style: "currency", currency: "EUR", notation: "compact" })
const full = new Intl.NumberFormat("en", { style: "currency", currency: "EUR", maximumFractionDigits: 0 })

interface Props {
  weeks: ChartBar[]
  range: ChartRange
  setRange: (range: ChartRange) => void
  load: (range: ChartRange) => void
  isLoading: boolean
  showOrders: () => void
}

export function RevenueByWeek({ weeks, range, setRange, load, isLoading, showOrders }: Props) {
  return (
    <Chart
      label="Revenue by week" bars={weeks} format={(value) => short.format(value)} formatFull={(value) => full.format(value)}
      labels={{ now: "This year", before: "Last year", bar: "Week", from: "First week", to: "Last week", table: "Show as table" }}
      range={range} onRangeChange={setRange} onRangeCommitted={load} pending={isLoading} summary={\`\${range[1] - range[0]} weeks\`}
      empty="Nothing was sold in this time. Choose a longer one."
    >
      <ChartNote at={38} label="Your agent noticed something in week 39">
        <p>One partner in Hamburg ordered for €153,624, against €1,996 in a usual week.</p>
        <Button size="sm" onClick={showOrders}>Show only these orders</Button>
      </ChartNote>
    </Chart>
  )
}`,
    },
    {
      title: "A color of its own for good news",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { Chart, type ChartBar } from "@/components/ui/chart"

export function RevenueByWeek({ weeks }: { weeks: ChartBar[] }) {
  return <Chart label="Revenue by week" bars={weeks} format={String} labels={{ now: "This year", bar: "Week", table: "Show as table" }} className="text-green-600" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["button", "popover", "table", "theme"],
  screen: {
    parts: [
      {
        name: "Chart",
        children: "none",
        events: ["range"],
        props: {
          label: {
            type: "text",
            required: true,
            maxLength: 80,
            description: "Says what is drawn, such as Revenue by week.",
          },
          source: {
            type: "source",
            required: true,
            description:
              "The amounts over time. The app decides which ones the user may see, and how they are written.",
          },
          compare: { type: "boolean", description: "Whether the same time before stands behind the bars." },
          notes: {
            type: "list",
            description: "What the agent noticed, each about one bar.",
            of: {
              bar: { type: "text", required: true, description: "The id of the bar." },
              text: {
                type: "text",
                required: true,
                maxLength: 240,
                description: "What is worth knowing, with the number that shows it.",
              },
            },
          },
        },
      },
    ],
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})
