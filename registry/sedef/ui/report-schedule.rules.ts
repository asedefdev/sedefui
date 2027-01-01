import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "report-schedule",
  title: "Report Schedule",
  kind: "component",
  group: "Build",
  version: "0.1.1",
  tier: "pro",
  summary:
    "The same report again and again: when, to whom and which view. The next mail stands beside it as it will arrive.",
  keywords: [
    "scheduled report",
    "email report",
    "recurring report",
    "subscription",
    "report delivery",
    "weekly summary",
    "cron",
    "distribution list",
    "export",
    "digest",
  ],
  useWhen: [
    "A view is sent to people on certain days, and they should not have to open the app.",
    "Some of those who get it may not see everything in it. The preview shows what each of them sees.",
  ],
  avoidWhen: [
    { when: "Something runs again and again, and nobody gets a mail.", use: "Repeat." },
    { when: "It is sent once, now.", use: "Share." },
    { when: "People should hear of it when something happens.", use: "Rules." },
    { when: "A person chooses which notices they get.", use: "Settings List." },
  ],
  parts: [
    {
      name: "ReportSchedule",
      description:
        "The same report, again and again: when, to whom, which view, and what happens when there is nothing in it. The next one stands beside it as it will arrive.",
    },
  ],
  variants: [
    {
      prop: "value.rule",
      value: '{ unit: "week", days: [1], at: "08:00" }',
      meaning: "The same rule that Repeat uses.",
    },
    {
      prop: "value.empty",
      value: '"say"',
      meaning: "A mail comes also when there is nothing in it, so nobody wonders whether the report broke.",
    },
    { prop: "value.empty", value: '"skip"', meaning: "No mail comes then. The preview says so." },
    {
      prop: "people[].covered",
      value: '"amounts"',
      meaning: "This one may not see them. They are covered in the mail.",
    },
  ],
  accessibility: [
    "The days and the time are parts of a sentence. Each of them opens with Enter and says what it changes.",
    "Somebody has to get it, so the last person cannot be taken off.",
    "The server decides what each person may see. The preview only shows it, so send it rows this reader may see.",
    "Say in the mail itself who set it up and how it can be stopped.",
  ],
  examples: [
    {
      title: "Invoices due, every Monday",
      kind: "good",
      code: `import * as React from "react"
import { type ReportPlan, type ReportReader, ReportSchedule, type ReportScheduleLabels, type ReportView } from "@/components/ui/report-schedule"

export function WeeklyReport({ views, people, now, save, labels }: { views: ReportView[]; people: ReportReader[]; now: string; save: (plan: ReportPlan) => void; labels: ReportScheduleLabels }) {
  const [plan, setPlan] = React.useState<ReportPlan>({ rule: { unit: "week", days: [1], at: "08:00" }, view: "due", to: ["deniz"], empty: "say" })
  return (
    <ReportSchedule
      value={plan}
      onValueChange={(next) => { setPlan(next); save(next) }}
      views={views}
      people={people}
      now={now}
      locale="en-GB"
      labels={labels}
    />
  )
}`,
    },
    {
      title: "A raw field for the addresses",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { ReportSchedule, type ReportScheduleProps } from "@/components/ui/report-schedule"

export function WeeklyReport({ setAddresses, ...props }: ReportScheduleProps & { setAddresses: (text: string) => void }) {
  return (
    <div>
      <ReportSchedule {...props} />
      <textarea onChange={(event) => setAddresses(event.target.value)} />
    </div>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["cn"],
  registryDependencies: [
    "avatar",
    "button",
    "people-picker",
    "popover",
    "repeat",
    "rolling-number",
    "segmented-control",
    "select",
    "theme",
  ],
  lib: ["names", "repeats", "time", "who"],
  screen: { unavailable: "It sends mail to people again and again, so a person has to set it up." },
  changelog: [
    {
      version: "0.1.1",
      notes:
        "What a reader does not see stands below the name in a narrow place. Before, it could lie over the picture of the reader.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})
