import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "month-picker",
  title: "Month Picker",
  kind: "component",
  group: "Input",
  version: "0.2.2",
  tier: "free",
  summary: "Picks a month, or any months in a row, with one stroke.",
  keywords: ["month range", "period", "quarter", "fiscal quarter", "year month", "date range", "reporting period"],
  useWhen: [
    "The user picks a month, such as the end of a card or the month of a bill.",
    "A report or an agent works on a period of whole months. Pass range, and quarterLabel for whole quarters.",
  ],
  avoidWhen: [
    { when: "A day matters.", use: "Date Picker." },
    { when: "Only a few fixed periods are possible.", use: 'Select, with choices such as "Last 12 months".' },
  ],
  parts: [
    {
      name: "MonthPicker",
      description:
        'The field with its months in a panel. value is text: "2026-10", with range "2026-10/2026-12", or "" for nothing. clearLabel adds a button that removes the choice.',
    },
    { name: "MonthGrid", description: "The twelve months alone, for other layouts. Takes the same value." },
  ],
  variants: [
    {
      prop: "range",
      value: "true",
      meaning: "Any months in a row. Press, drag and let go, or click the first and the last one.",
    },
    {
      prop: "quarterLabel",
      value: "(quarter) => `Q${quarter}`",
      meaning: "With range: a button in front of each row, for the whole quarter.",
    },
  ],
  accessibility: [
    "Name it with FieldLabel, or pass aria-label.",
    "The arrow keys go from month to month, Page Up and Page Down by a year. With range, Enter sets one end and then the other, and Escape forgets the first.",
    "Check the months on the server too: monthsOf from lib/months reads a value, and returns nothing for a text that is no month. formatMonths says one in words.",
  ],
  examples: [
    {
      title: "The period of a report",
      kind: "good",
      code: `import { Field, FieldLabel } from "@/components/ui/field"
import { MonthPicker } from "@/components/ui/month-picker"

export function Period({ period, onChange }: { period: string; onChange: (period: string) => void }) {
  return (
    <Field name="period">
      <FieldLabel>Period</FieldLabel>
      <MonthPicker range locale="en-GB" value={period} onValueChange={onChange} max="2027-12" placeholder="Pick the months" previousLabel="Previous year" nextLabel="Next year" quarterLabel={(quarter) => \`Q\${quarter}\`} />
    </Field>
  )
}`,
    },
    {
      title: "Placeholder used as the label",
      kind: "bad",
      violates: "field-label",
      code: `import { MonthPicker } from "@/components/ui/month-picker"

export function Period() {
  return <MonthPicker name="period" locale="en-GB" placeholder="Period" previousLabel="Previous year" nextLabel="Next year" />
}`,
    },
  ],
  checks: ["field-label"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme", "button", "rolling-number"],
  lib: ["months", "use-field-value"],
  screen: {
    parts: [
      {
        name: "MonthPicker",
        children: "none",
        events: ["change"],
        props: {
          name: { type: "text", required: true, description: "The key of the value when an action reads the form." },
          value: {
            type: "text",
            maxLength: 15,
            description: "The month at the start, such as 2026-10, or with range the months, such as 2026-10/2026-12.",
          },
          range: { type: "boolean", description: "Whether the user picks several months in a row." },
          min: { type: "text", maxLength: 7, description: "The first month the user can pick, such as 2026-01." },
          max: { type: "text", maxLength: 7, description: "The last month the user can pick, such as 2027-12." },
        },
      },
    ],
  },
  changelog: [
    {
      version: "0.2.2",
      notes: "What stands in it for screen readers only no longer makes the area around it scroll as well.",
    },
    { version: "0.2.1", notes: "A month can be pressed by saying its name to the computer." },
    { version: "0.2.0", notes: "In use, the bed turns to a plate and rises. An error no longer colors the field." },
    { version: "0.1.0", notes: "First version." },
  ],
})
