import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "date-picker",
  title: "Date Picker",
  kind: "component",
  group: "Input",
  version: "0.3.1",
  tier: "free",
  summary: "Picks one calendar day.",
  keywords: ["date input", "date field", "day picker", "datepicker", "birthday", "deadline"],
  useWhen: ["The user picks a day, such as a publish date or a deadline."],
  avoidWhen: [
    { when: "Only whole months matter.", use: "Month Picker." },
    { when: "A time matters.", use: "Time Field, beside it or alone." },
    { when: "People see and move what is planned.", use: "Schedule." },
    { when: "Only a few fixed periods are possible.", use: 'Select, with choices such as "Last 7 days".' },
    { when: "Text that only shows a date.", use: "Plain text in a time element." },
  ],
  parts: [
    {
      name: "DatePicker",
      description:
        'The field with its calendar. value is text like "2026-12-25", or "" for no date. clearLabel adds a button that removes the day. shortcuts offers a few days by name, such as Tomorrow.',
    },
    {
      name: "Calendar",
      description: "The month grid alone, for other layouts. Takes the props of DayPicker from react-day-picker.",
    },
  ],
  variants: [],
  accessibility: [
    "Name it with FieldLabel, or pass aria-label.",
    "Import the locale from react-day-picker/locale and render DatePicker from a Client Component.",
    "Pass min and max when only some days make sense. The calendar offers month and year lists when they are more than a year apart, or when there is only a max in the past, as for a birthday.",
    "Check the day on the server too. The browser can send any text.",
  ],
  examples: [
    {
      title: "Publish date",
      kind: "good",
      code: `"use client"

import { tr } from "react-day-picker/locale"
import { DatePicker } from "@/components/ui/date-picker"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"

export function PublishDate({ today }: { today: string }) {
  return (
    <Field name="publishDate">
      <FieldLabel>Yayın tarihi</FieldLabel>
      <DatePicker locale={tr} placeholder="Tarih seçin" clearLabel="Temizle" min={today} />
      <FieldDescription>Boş bırakırsanız hemen yayınlanır.</FieldDescription>
    </Field>
  )
}`,
    },
    {
      title: "Placeholder used as the label",
      kind: "bad",
      violates: "field-label",
      code: `"use client"

import { enUS } from "react-day-picker/locale"
import { DatePicker } from "@/components/ui/date-picker"

export function PublishDate() {
  return <DatePicker name="publishDate" locale={enUS} placeholder="Publish date" />
}`,
    },
  ],
  checks: ["field-label"],
  dependencies: ["@base-ui/react", "cn", "react-day-picker"],
  registryDependencies: ["theme", "button"],
  screen: {
    parts: [
      {
        name: "DatePicker",
        children: "none",
        events: [],
        props: {
          name: { type: "text", required: true, description: "The key of the value when an action reads the form." },
          value: { type: "date", description: "The day at the start." },
          min: { type: "date", description: "The first day the user can pick." },
          max: { type: "date", description: "The last day the user can pick." },
          required: { type: "boolean", description: "Whether the user has to fill it in." },
        },
      },
    ],
  },
  changelog: [
    {
      version: "0.3.1",
      notes: "What stands in it for screen readers only no longer makes the area around it scroll as well.",
    },
    { version: "0.3.0", notes: "The days lie on a bed, and the chosen one is a plate. New: shortcuts." },
    {
      version: "0.2.0",
      notes:
        "In use, the bed turns to a plate and rises. An error no longer colors the field. Numbers roll to their new value, digit by digit.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})
