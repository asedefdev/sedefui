import {
  Timeline,
  TimelineDay,
  TimelineDetail,
  TimelineEvent,
  TimelineTime,
  TimelineTitle,
} from "@/registry/sedef/ui/timeline"

export function TimelineExample() {
  return (
    <Timeline className="max-w-md rounded-2xl bg-card shadow-raised p-(--space-inset)">
      <TimelineDay label="Today" level={2}>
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
}
