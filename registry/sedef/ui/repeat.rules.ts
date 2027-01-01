import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "repeat",
  title: "Repeat",
  kind: "component",
  group: "Input",
  version: "0.2.1",
  tier: "pro",
  summary: "When something happens again, as a sentence whose parts can be changed, with its next runs below.",
  keywords: [
    "recurrence",
    "recurring",
    "cron",
    "every week",
    "weekly",
    "monthly",
    "routine",
    "automation",
    "scheduled task",
  ],
  useWhen: [
    "An agent does something again and again, and a person says when.",
    "Work or a meeting comes back every week or every month.",
  ],
  avoidWhen: [
    { when: "It happens once.", use: "Date Picker and Time Field." },
    { when: "People see everything that is planned.", use: "Schedule." },
    { when: "It also says who does the work and what they may do.", use: "Handoff." },
  ],
  parts: [
    {
      name: "Repeat",
      description:
        'The sentence, with its days and its time to press, and the next three runs. value is { unit, days, at }: weekdays with 0 for Sunday, or days of the month from 1 to 31, and a time such as "09:00".',
    },
  ],
  variants: [
    { prop: "value.unit", value: "week", meaning: "On weekdays. Days next to each other are chosen in one pull." },
    {
      prop: "value.unit",
      value: "month",
      meaning:
        "On days of the month. The 29th, 30th and 31st fall on the last day of a month that is too short for them, and the next runs show it.",
    },
  ],
  accessibility: [
    "The app writes the sentence with labels.sentence, so that it is a real one in every language. Each part that can be pressed says what it changes, with labels.changeDays and labels.changeTime.",
    "At least one day always stays chosen. To stop it, give people a switch beside it.",
    "Let the server work out the runs with runsOf from lib/repeats. It counts exactly as the user has seen it. Its times have no time zone, so record which one is meant.",
  ],
  examples: [
    {
      title: "When an agent writes its report",
      kind: "good",
      code: `import { Repeat, type RepeatLabels, type RepeatRule } from "@/components/ui/repeat"

const labels: RepeatLabels = {
  sentence: (_, days, time) => ["The agent writes the report ", { part: "days", text: days }, " ", { part: "time", text: \`at \${time}\` }, "."],
  days: ({ unit }, names) => (unit === "month" ? \`on day \${names} of every month\` : \`every \${names}\`),
  units: { week: "Days of the week", month: "Days of the month" },
  changeDays: "change the days",
  changeTime: "change the time",
  next: "The next three runs",
  away: (days) => (days === 0 ? "today" : days === 1 ? "tomorrow" : \`in \${days} days\`),
}

export function ReportDays({ rule, onChange }: { rule: RepeatRule; onChange: (rule: RepeatRule) => void }) {
  return <Repeat value={rule} onValueChange={onChange} locale="en-GB" labels={labels} />
}`,
    },
    {
      title: "Colors of its own",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { Repeat, type RepeatLabels, type RepeatRule } from "@/components/ui/repeat"

export function ReportDays({ rule, labels, onChange }: { rule: RepeatRule; labels: RepeatLabels; onChange: (rule: RepeatRule) => void }) {
  return <Repeat className="bg-[#fef3c7]" value={rule} onValueChange={onChange} locale="en-GB" labels={labels} />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "popover", "rolling-number", "segmented-control", "time-field"],
  lib: ["repeats", "time", "use-now"],
  screen: {
    parts: [
      {
        name: "Repeat",
        children: "none",
        events: ["change"],
        props: {
          source: {
            type: "source",
            required: true,
            description: "The rule as the app records it, and the work it belongs to.",
          },
        },
      },
    ],
  },
  changelog: [
    {
      version: "0.2.1",
      notes: "With very large text on a phone, the next three times stand below each other, and the days can be read.",
    },

    {
      version: "0.2.0",
      notes:
        "The 29th, 30th and 31st fall on the last day of a short month. Before, such a month was left out. If your server works out the runs with runsOf, update it at the same time, or both sides say something else.",
    },
    { version: "0.1.1", notes: "The next runs fit on a phone: months are written short." },
    { version: "0.1.0", notes: "First version." },
  ],
})
