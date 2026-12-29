import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "toggle-group",
  title: "Toggle Group",
  kind: "component",
  group: "Input",
  version: "0.1.0",
  tier: "free",
  summary: "Switches several short choices on and off, side by side.",
  keywords: [
    "toggle button group",
    "multi select buttons",
    "weekday picker",
    "multiple choice",
    "filter chips",
    "toolbar toggles",
  ],
  useWhen: [
    "Several of two to seven short choices can be on at once, such as weekdays or ways to be told.",
    "People often switch neighbors together. One pull across them is enough.",
  ],
  avoidWhen: [
    { when: "Only one can be on.", use: "Segmented Control." },
    { when: "Each choice needs a line of explanation.", use: "Checkbox, one for each, in a FieldSet." },
    { when: "There are more than seven, or their names are long.", use: "Combobox with several values." },
  ],
  parts: [
    {
      name: "ToggleGroup",
      description:
        "Several can be on at once. Neighbors that are on grow into one plate, and a pull across them switches them all.",
    },
    {
      name: "ToggleGroupItem",
      description:
        "One of them. All are as wide as the widest. Give it an aria-label when it only shows an icon or a few letters.",
    },
  ],
  variants: [{ prop: "className", value: '"w-full"', meaning: "Fills the row. All are still equally wide." }],
  accessibility: [
    "Name the group with aria-label or aria-labelledby.",
    "Tab reaches it once, arrow keys go from one to the next, and Space switches.",
    'Say in words what is on when the short names do not, such as "Monday to Friday, at 08:00".',
  ],
  examples: [
    {
      title: "The days of a report",
      kind: "good",
      code: `import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

export function ReportDays({ on, setOn }: { on: string[]; setOn: (on: string[]) => void }) {
  return (
    <ToggleGroup aria-label="Days of the report" value={on} onValueChange={setOn} className="w-full">
      {days.map((day) => (
        <ToggleGroupItem key={day} value={day} aria-label={day}>{day.slice(0, 2)}</ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}`,
    },
    {
      title: "Buttons of your own that switch",
      kind: "bad",
      violates: "no-raw-element",
      code: `export function ReportDays({ on, toggle }: { on: string[]; toggle: (day: string) => void }) {
  return (
    <div role="group" aria-label="Days of the report">
      {["Mo", "Tu", "We"].map((day) => (
        <button key={day} type="button" aria-pressed={on.includes(day)} onClick={() => toggle(day)}>{day}</button>
      ))}
    </div>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme"],
  lib: ["pull", "use-field-value"],
  screen: {
    unavailable: "A group of buttons leaves open what each one means. An agent asks with a Checkbox for each choice.",
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})
