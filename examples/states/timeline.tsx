import {
  Timeline,
  TimelineDay,
  TimelineDetail,
  TimelineEvent,
  TimelineTime,
  TimelineTitle,
} from "@/registry/sedef/ui/timeline"

export function TimelineStates({ long }: { long: boolean }) {
  const title = long
    ? "Uluslararası satın alma sözleşmesinin ödeme vadesi 30 günden 45 güne çıkarıldı"
    : "Payment term changed from 30 to 45 days"
  return (
    <Timeline className="max-w-lg">
      <TimelineDay label={long ? "Bugün" : "Today"} level={2}>
        <TimelineEvent
          actor="agent"
          actorLabel={long ? "Sözleşme değerlendirme agent'ı" : "Contract agent"}
          unreviewed={long ? "Henüz kimse bakmadı" : "Not reviewed yet"}
        >
          <TimelineTitle>{title}</TimelineTitle>
          <TimelineTime dateTime="2026-12-25T09:12:00Z">09:12</TimelineTime>
          <TimelineDetail label={long ? "Neden değişti?" : "Why?"}>{title}</TimelineDetail>
        </TimelineEvent>
        <TimelineEvent actor="agent" actorLabel={long ? "Fatura agent'ı" : "Invoice agent"}>
          <TimelineTitle>{title}</TimelineTitle>
          <TimelineTime dateTime="2026-12-25T09:00:00Z">09:00</TimelineTime>
        </TimelineEvent>
        <TimelineEvent actor="person">
          <TimelineTitle>{title}</TimelineTitle>
          <TimelineTime dateTime="2026-12-25T08:40:00Z">08:40</TimelineTime>
        </TimelineEvent>
      </TimelineDay>
      <TimelineDay label={long ? "Dün" : "Yesterday"} level={2}>
        <TimelineEvent actor="system">
          <TimelineTitle>{title}</TimelineTitle>
          <TimelineTime dateTime="2026-12-24T23:00:00Z">23:00</TimelineTime>
        </TimelineEvent>
      </TimelineDay>
    </Timeline>
  )
}
