import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "time-field",
  title: "Time Field",
  kind: "component",
  group: "Input",
  version: "0.2.1",
  tier: "free",
  summary: "Takes a time, or from when to when, typed or pulled over the day. What already takes time lies in it.",
  keywords: [
    "time picker",
    "time input",
    "time range",
    "clock",
    "hours",
    "start and end time",
    "opening hours",
    "availability",
  ],
  useWhen: [
    "The user picks a time of the day, such as when an agent runs.",
    "The user picks from when to when something lasts. Pass range, and busy to show what is already there.",
  ],
  avoidWhen: [
    { when: "A day matters, not a time.", use: "Date Picker." },
    { when: "Only a few times are possible.", use: "Select, or Segmented Control for two to four." },
    { when: "People see and move many things in time.", use: "Schedule." },
    { when: "It is a length without a beginning, such as 30 minutes.", use: "Number Field." },
  ],
  parts: [
    {
      name: "TimeField",
      description:
        'The typed times and the day beside them, in one field. value is text: "09:00", with range "09:00/10:30", or "" for nothing. start and end say which part of the day it shows, and it makes room for a time outside of it.',
    },
  ],
  variants: [
    {
      prop: "range",
      value: "true",
      meaning:
        "From when to when. Its plate is pulled as a whole, or at one of its ends. Needs startLabel and endLabel.",
    },
    {
      prop: "busy",
      value: "[{ start, end, label }]",
      meaning:
        "What already takes time. The plate holds on to its ends for a moment, and a clash is amber. Needs statusLabel, because color alone does not say it.",
    },
  ],
  accessibility: [
    "Name it with FieldLabel, or pass aria-label. With range, startLabel and endLabel name the two times.",
    "Everything can be typed. 9, 930, 9.30 and 2pm are all understood, and the arrow keys go by a step. The day beside it is for the pointer.",
    "A clash is said, but it does not stop the user. Whether two things may happen at once is for the app to decide, and the server checks it: timesOf from lib/time reads a value, and returns nothing for a text that is no time.",
    "A time has no time zone. When people in other countries see it, say which one is meant.",
  ],
  examples: [
    {
      title: "When a meeting takes place",
      kind: "good",
      code: `import { Field, FieldLabel } from "@/components/ui/field"
import { TimeField, type TimeFieldBusy } from "@/components/ui/time-field"

export function MeetingTime({ time, busy, onChange }: { time: string; busy: TimeFieldBusy[]; onChange: (time: string) => void }) {
  return (
    <Field name="time">
      <FieldLabel>Meeting</FieldLabel>
      <TimeField range locale="en-GB" startLabel="From" endLabel="To" value={time} onValueChange={onChange} busy={busy} statusLabel={(minutes, clash) => (clash ? \`Busy: \${clash.label}, \${clash.range}\` : \`Free, \${minutes} min\`)} />
    </Field>
  )
}`,
    },
    {
      title: "A time that nothing names",
      kind: "bad",
      violates: "field-label",
      code: `import { TimeField } from "@/components/ui/time-field"

export function MeetingTime() {
  return <TimeField name="time" locale="en-GB" defaultValue="09:00" />
}`,
    },
  ],
  checks: ["field-label"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme", "rolling-number"],
  lib: ["time", "use-field-value"],
  screen: {
    parts: [
      {
        name: "TimeField",
        children: "none",
        events: ["change"],
        props: {
          name: { type: "text", required: true, description: "The key of the value when an action reads the form." },
          value: {
            type: "text",
            maxLength: 11,
            description: "The time at the start, such as 09:00, or with range both, such as 09:00/10:30.",
          },
          range: { type: "boolean", description: "Whether the user picks from when to when." },
          startLabel: { type: "text", maxLength: 30, description: "With range: names the first time, such as From." },
          endLabel: { type: "text", maxLength: 30, description: "With range: names the second time, such as To." },
          start: { type: "text", maxLength: 5, description: "Where the shown part of the day begins, such as 08:00." },
          end: { type: "text", maxLength: 5, description: "Where the shown part of the day ends, such as 20:00." },
        },
      },
    ],
  },
  changelog: [
    { version: "0.2.1", notes: "A long text that is no time no longer stops the page when it is pasted." },
    { version: "0.2.0", notes: "In use, the bed turns to a plate and rises. An error no longer colors the field." },
    { version: "0.1.0", notes: "First version." },
  ],
})
