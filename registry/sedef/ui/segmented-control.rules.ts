import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "segmented-control",
  title: "Segmented Control",
  kind: "component",
  group: "Input",
  version: "0.1.0",
  tier: "free",
  summary: "Picks one of two to five short choices that take effect at once.",
  keywords: ["segmented button", "toggle group", "button group", "view switch", "single choice"],
  useWhen: [
    "The choice changes how the same content is shown, such as list or board, or day, week or month.",
    "A form asks for one of a few short values that need no explanation.",
  ],
  avoidWhen: [
    { when: "Each choice shows a different section of the page.", use: "Tabs." },
    { when: "There are more than five choices, or their names are long.", use: "Select." },
    { when: "Each choice needs a line of explanation.", use: "Radio Group." },
    { when: "The choice is only on or off.", use: "Switch." },
  ],
  parts: [
    {
      name: "SegmentedControl",
      description: "Holds the value. Control it with value and onValueChange. A name submits it with a form.",
    },
    { name: "SegmentedControlItem", description: "One choice. All are as wide as the widest." },
  ],
  variants: [],
  accessibility: [
    "Name it with aria-label, or pass it to FieldSet as render, so the legend names it.",
    "It is a radio group: Tab reaches it once and arrow keys move the choice, so a choice must be cheap to change.",
    "When a choice is only an icon, give its item an aria-label.",
  ],
  examples: [
    {
      title: "Range of a report",
      kind: "good",
      code: `import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"

export function ReportRange({ range, setRange }: { range: string; setRange: (range: string) => void }) {
  return (
    <SegmentedControl aria-label="Range" value={range} onValueChange={(value) => setRange(value as string)}>
      <SegmentedControlItem value="day">Day</SegmentedControlItem>
      <SegmentedControlItem value="week">Week</SegmentedControlItem>
      <SegmentedControlItem value="month">Month</SegmentedControlItem>
    </SegmentedControl>
  )
}`,
    },
    {
      title: "Choices without a name",
      kind: "bad",
      violates: "field-label",
      code: `import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"

export function ReportRange() {
  return (
    <SegmentedControl defaultValue="day">
      <SegmentedControlItem value="day">Day</SegmentedControlItem>
      <SegmentedControlItem value="week">Week</SegmentedControlItem>
    </SegmentedControl>
  )
}`,
    },
  ],
  checks: ["field-label", "no-raw-element"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme"],
  screen: {
    parts: [
      {
        name: "SegmentedControl",
        children: "none",
        events: ["change"],
        props: {
          label: { type: "text", required: true, description: "Names the control for screen readers." },
          name: { type: "text", required: true, description: "The key of the value when an action reads the form." },
          options: {
            type: "list",
            required: true,
            description: "Two to five short choices.",
            of: {
              value: { type: "text", required: true, description: "The stored value." },
              label: { type: "text", required: true, maxLength: 24, description: "What the user reads." },
            },
          },
          value: { type: "text", description: "The chosen value at the start." },
        },
      },
    ],
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})
