import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "indicators",
  title: "Indicators",
  kind: "component",
  group: "Numbers",
  version: "0.2.1",
  tier: "free",
  summary:
    "The few numbers a screen is about, side by side on one bed. Choosing one decides what the rest of the screen shows.",
  keywords: ["kpi", "stat", "statistic card", "metric", "scorecard", "summary", "big number", "dashboard"],
  useWhen: ["Two to six numbers say how things are going.", "A chart or a list below can show each of them in turn."],
  avoidWhen: [
    { when: "It is a part of a whole, such as a monthly allowance.", use: "Usage." },
    { when: "There are more than six numbers.", use: "Table." },
    { when: "When it happened matters more than how much it is.", use: "Chart." },
    { when: "The choices are views without a number.", use: "Segmented Control or Tabs." },
  ],
  parts: [
    {
      name: "Indicators",
      description:
        "All of them, from items. Each has a label, a value with its format, and either a change in words or an alert. Numbers count to their new value.",
    },
  ],
  variants: [
    {
      prop: "onValueChange",
      value: "set",
      meaning: "One is chosen, and a plate lies on it. Without it they are only read.",
    },
    {
      prop: "items[].change",
      value: "direction and text",
      meaning: "How it has moved, in words. The arrow alone does not say whether that is good.",
    },
    {
      prop: "items[].alert",
      value: "text",
      meaning: "Something is wrong with it. Say what, such as Over 5% limit. It stands in the place of the change.",
    },
  ],
  accessibility: [
    "With a choice it is one radio group: Tab reaches it once, and the arrow keys go through the numbers.",
    "Keep the change and the alert under 20 letters, so that they fit two in a row on a phone.",
    "An alert is said in words. Its color only helps to find it.",
  ],
  examples: [
    {
      title: "Sales, and what the chart below shows",
      kind: "good",
      code: `import { type Indicator, Indicators } from "@/components/ui/indicators"

const euro = new Intl.NumberFormat("en", { style: "currency", currency: "EUR", notation: "compact" })
const percent = new Intl.NumberFormat("en", { style: "percent", maximumFractionDigits: 1 })

export function Sales({ revenue, returns, shown, setShown }: { revenue: number; returns: number; shown: string; setShown: (id: string) => void }) {
  const items: Indicator[] = [
    { id: "revenue", label: "Revenue", value: revenue, format: (value) => euro.format(value), change: { direction: "up", text: "15% above 2025" } },
    { id: "returns", label: "Returns", value: returns, format: (value) => percent.format(value), alert: returns > 0.05 ? "Over 5% limit" : undefined },
  ]
  return <Indicators label="What the chart shows" items={items} value={shown} onValueChange={setShown} />
}`,
    },
    {
      title: "Colored by hand",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { type Indicator, Indicators } from "@/components/ui/indicators"

export function Sales({ items }: { items: Indicator[] }) {
  return <Indicators label="Sales" items={items} className="bg-emerald-50" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme", "rolling-number"],
  screen: {
    parts: [
      {
        name: "Indicators",
        children: "none",
        events: ["choose"],
        props: {
          label: { type: "text", required: true, maxLength: 80, description: "Says what they are about." },
          items: {
            type: "list",
            required: true,
            description: "Two to six numbers.",
            of: {
              source: {
                type: "source",
                required: true,
                description:
                  "The number and what it is compared with. The app reads it and writes it in the user's language.",
              },
              label: { type: "text", required: true, maxLength: 24, description: "Two or three words." },
              alert: { type: "text", maxLength: 20, description: "Only when something is wrong with it. Says what." },
            },
          },
        },
      },
    ],
  },
  changelog: [
    { version: "0.2.1", notes: "Says when to use Usage instead. Nothing looks different." },
    { version: "0.2.0", notes: "Numbers roll to their new value, digit by digit." },
    { version: "0.1.0", notes: "First version." },
  ],
})
