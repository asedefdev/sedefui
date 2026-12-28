import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "timeline",
  title: "Timeline",
  kind: "component",
  group: "Display",
  version: "0.2.0",
  tier: "free",
  summary: "What happened to a record, by day, and whether a person, an agent or the system did it.",
  keywords: ["activity feed", "history", "audit log", "changelog", "events", "agent activity"],
  useWhen: [
    "People need to see who changed a record, when, and why.",
    "Agents and people work on the same record, and it must stay clear who did what.",
  ],
  avoidWhen: [
    { when: "People search, sort or compare many events.", use: "Data Table." },
    { when: "It shows steps that are still to be done.", use: "Stepper." },
    { when: "It shows what is planned.", use: "Schedule." },
    { when: "One change has to be approved.", use: "Decision Card." },
    { when: "Somebody has to answer what happened.", use: "Inbox." },
  ],
  parts: [
    { name: "Timeline", description: "Holds the days, newest first. New events make room for themselves smoothly." },
    {
      name: "TimelineDay",
      description:
        'A heading such as "Today" with the events of that day. The app groups the events, because it knows the time zone.',
    },
    {
      name: "TimelineEvent",
      description:
        "One event. actor says who did it. An agent needs an actorLabel. unreviewed takes the words that nobody has looked yet, and turns on the agent mark.",
    },
    { name: "TimelineTitle", description: "What happened, in one sentence." },
    { name: "TimelineTime", description: "When. dateTime holds the exact time for machines." },
    { name: "TimelineDetail", description: "The reason or the difference, opened in place with its label." },
    { name: "TimelineMore", description: "Loads older events. While loading it keeps its size and the focus." },
  ],
  variants: [
    { prop: "actor", value: "person", meaning: "A person did it. Name them in the title." },
    { prop: "actor", value: "agent", meaning: "An agent did it. actorLabel says which one." },
    { prop: "actor", value: "system", meaning: "A scheduled or automatic step did it, with no choice involved." },
  ],
  accessibility: [
    "Say in the title who did it and what. The icon alone is not read.",
    "Take unreviewed away as soon as a person has looked, and only then.",
    "Do not announce every new event. Use a Toast for the few that need attention now.",
  ],
  examples: [
    {
      title: "History of a contract",
      kind: "good",
      code: `import { Timeline, TimelineDay, TimelineDetail, TimelineEvent, TimelineTime, TimelineTitle } from "@/components/ui/timeline"

export function ContractHistory() {
  return (
    <Timeline>
      <TimelineDay label="Today">
        <TimelineEvent actor="agent" actorLabel="Contract agent" unreviewed="Not reviewed yet">
          <TimelineTitle>Payment term changed from 30 to 45 days</TimelineTitle>
          <TimelineTime dateTime="2026-12-25T09:12:00Z">09:12</TimelineTime>
          <TimelineDetail label="Why?">Clause 4 of the signed contract says 45 days.</TimelineDetail>
        </TimelineEvent>
        <TimelineEvent actor="person">
          <TimelineTitle>Ada Lovelace uploaded the signed contract</TimelineTitle>
          <TimelineTime dateTime="2026-12-25T08:40:00Z">08:40</TimelineTime>
        </TimelineEvent>
      </TimelineDay>
    </Timeline>
  )
}`,
    },
    {
      title: "Loading older events with a raw button",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { Timeline, TimelineDay, TimelineEvent, TimelineTitle } from "@/components/ui/timeline"

export function ContractHistory({ load }: { load: () => void }) {
  return (
    <Timeline>
      <TimelineDay label="Today">
        <TimelineEvent actor="system"><TimelineTitle>Backup finished</TimelineTitle></TimelineEvent>
      </TimelineDay>
      <button type="button" onClick={load}>Older</button>
    </Timeline>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["button", "theme"],
  screen: {
    parts: [
      {
        name: "Timeline",
        children: "none",
        events: [],
        props: {
          source: {
            type: "source",
            required: true,
            description: "The events. The app says who did each one, so an agent cannot claim to be a person.",
          },
          limit: { type: "number", min: 1, max: 50, description: "How many events to show at first." },
        },
      },
    ],
  },
  changelog: [
    { version: "0.2.0", notes: "Numbers roll to their new value, digit by digit." },
    { version: "0.1.0", notes: "First version." },
  ],
})
