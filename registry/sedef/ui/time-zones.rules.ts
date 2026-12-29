import { defineItem } from "@sedef/rules"

const about =
  "One day in several places at once. A plate over one hour lies over all of them, and it says who is at work, awake or asleep. Where the sun is up the day is high, and working hours are filled."

export default defineItem({
  name: "time-zones",
  title: "Time Zones",
  kind: "component",
  group: "Display",
  version: "0.1.1",
  tier: "free",
  summary: about,
  keywords: [
    "time zone",
    "world clock",
    "meeting planner",
    "working hours",
    "daylight",
    "offices",
    "daylight saving",
    "remote team",
    "call abroad",
    "overlap",
  ],
  useWhen: [
    "People in several countries need one time that suits all of them.",
    "Somebody wants to know whether an office is open now, or whether a person sleeps.",
  ],
  avoidWhen: [
    { when: "A time is chosen in one place.", use: "Time Field." },
    { when: "The meetings of a day are shown.", use: "Schedule." },
  ],
  parts: [{ name: "TimeZones", description: about }],
  variants: [
    {
      prop: "places",
      value: "list",
      meaning: "The first one is where the day begins and ends. zone is a name such as Europe/Berlin, never an offset.",
    },
    {
      prop: "places[].at",
      value: "latitude and longitude",
      meaning: "The daylight is that of the place and the day. Without them it is from seven to seven.",
    },
    {
      prop: "places[].work, daysOff",
      value: "times, days",
      meaning: "Nine to five and no weekend unless they are given.",
    },
    { prop: "minutes, step", value: "60, 30", meaning: "How long the plate is, and in which steps it is pulled." },
  ],
  accessibility: [
    "The plate is a slider: the arrow keys move it, Home and End go to the ends of the day, Page Up and Page Down to another day at the same time.",
    "What the shapes show is also said: every place has its time, its day and what people do then.",
    "value is an instant, so nothing has to be converted when it is saved.",
    "Clock changes come from the browser. A day on which they change has 23 or 25 hours, and the place says so.",
    "To choose a day far away, put a date picker beside it.",
  ],
  examples: [
    {
      title: "Offices in three countries",
      kind: "good",
      code: `import * as React from "react"
import { TimeZones, type TimeZonesLabels } from "@/components/ui/time-zones"

const places = [
  { id: "izmir", name: "İzmir", zone: "Europe/Istanbul", at: [38.42, 27.14] as [number, number] },
  { id: "berlin", name: "Berlin", zone: "Europe/Berlin", at: [52.52, 13.4] as [number, number] },
  { id: "dubai", name: "Dubai", zone: "Asia/Dubai", work: ["08:00", "17:00"] as [string, string] },
]

export function Offices({ labels }: { labels: TimeZonesLabels }) {
  const [value, setValue] = React.useState("2027-03-24T12:00:00.000Z")
  return (
    <TimeZones label="Our offices" places={places} value={value} onValueChange={setValue} locale="en-GB" labels={labels} />
  )
}`,
    },
    {
      title: "Blue by hand for the night",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { TimeZones, type TimeZonesProps } from "@/components/ui/time-zones"

export function Offices(props: TimeZonesProps) {
  return <TimeZones {...props} className="bg-blue-950" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "rolling-number"],
  lib: ["draw", "pull", "rove", "time", "zones"],
  screen: {
    parts: [
      {
        name: "TimeZones",
        children: "none",
        events: [],
        props: {
          label: { type: "text", required: true, maxLength: 80, description: "What it shows, such as Our offices." },
          source: {
            type: "source",
            required: true,
            description: "The places with their time zones and working hours, and the time, as the app knows them.",
          },
        },
      },
    ],
  },
  changelog: [
    { version: "0.1.1", notes: "A short time can also be taken a little beside its plate, as it was meant to be." },
    { version: "0.1.0", notes: "First version." },
  ],
})
