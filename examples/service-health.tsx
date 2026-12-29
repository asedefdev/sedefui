"use client"

import * as React from "react"
import { type HealthService, ServiceHealth, type ServiceHealthLabels } from "@/registry/sedef/ui/service-health"
import { type Language, languages, speak } from "./language"

export function serviceHealthLabels(language: Language): ServiceHealthLabels {
  const t = speak(language)
  const say = (value: number) => value.toLocaleString(languages[language].locale)
  return {
    day: t("Day", "Gün", "اليوم"),
    marks: t(
      "A mark is a day with trouble. Dark was out, pale was slow.",
      "Her iz sorunlu bir gün. Koyu olan durdu, soluk olan yavaşladı.",
      "كل علامة يوم فيه مشكلة. الداكن توقف والباهت بطء.",
    ),
    worked: (days) =>
      t(
        `Time without an outage in ${say(days)} days`,
        `${say(days)} günde kesintisiz süre`,
        `الوقت بلا انقطاع في ${say(days)} يومًا`,
      ),
    out: (length) => t(`${length} out`, `${length} durdu`, `توقف ${length}`),
    slow: (length) => t(`${length} slow`, `${length} yavaştı`, `بطء ${length}`),
    since: (time) => t(`since ${time}`, `${time} saatinden beri`, `منذ ${time}`),
    quiet: t("Everything worked on this day.", "Bu gün her şey çalıştı.", "عمل كل شيء في هذا اليوم."),
    before: t("Trouble before", "Önceki sorun", "المشكلة السابقة"),
    after: t("Trouble after", "Sonraki sorun", "المشكلة التالية"),
  }
}

export const healthNow = "2026-12-28T11:40"
export const healthServices: HealthService[] = [
  {
    id: "bank",
    name: "Payments to the bank",
    now: "Slow since 08:12",
    isTrouble: true,
    events: [
      {
        id: "b1",
        from: "2026-10-14T06:05",
        to: "2026-10-14T06:52",
        is: "out",
        why: "The bank closed its gate for maintenance and told nobody.",
      },
      {
        id: "b2",
        from: "2026-11-30T15:10",
        to: "2026-11-30T18:40",
        is: "slow",
        why: "Everybody paid on the last day of the month.",
      },
      {
        id: "b3",
        from: "2026-12-12T09:14",
        to: "2026-12-12T11:01",
        is: "out",
        why: "The certificate of the bank had run out. It was renewed.",
      },
      { id: "b4", from: "2026-12-28T08:12", is: "slow", why: "The bank answers after 20 seconds instead of one." },
    ],
  },
  {
    id: "invoices",
    name: "Reading of invoices",
    now: "Works",
    events: [
      {
        id: "i1",
        from: "2026-11-03T09:00",
        to: "2026-11-03T16:30",
        is: "slow",
        why: "4,200 invoices came at once after the holidays.",
      },
      {
        id: "i2",
        from: "2026-12-12T09:20",
        to: "2026-12-12T10:05",
        is: "slow",
        why: "It waited for the bank to check account numbers.",
      },
    ],
  },
  {
    id: "ledger",
    name: "General ledger",
    now: "Works",
    events: [
      {
        id: "l1",
        from: "2026-10-31T22:40",
        to: "2026-11-01T04:10",
        is: "out",
        why: "The month was closed, and a disk was full by midnight.",
      },
    ],
  },
  {
    id: "reports",
    name: "Reports",
    now: "Works",
    events: [
      { id: "r1", from: "2026-11-01T07:00", to: "2026-11-01T08:20", is: "slow", why: "It caught up with the ledger." },
      {
        id: "r2",
        from: "2026-12-04T13:02",
        to: "2026-12-04T13:21",
        is: "out",
        why: "A new version did not start. The one before was put back.",
      },
    ],
  },
  { id: "archive", name: "Archive", now: "Works", since: "2026-11-16", events: [] },
]
const labels = serviceHealthLabels("en")

/** The systems of a finance team. Pull the plate over the days, or press a mark. */
export function ServiceHealthExample() {
  const [day, setDay] = React.useState("2026-12-12")
  return (
    <div className="w-full max-w-4xl rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <ServiceHealth
        label="Systems of the finance team"
        state="Payments to the bank are slow since 08:12. All others work."
        services={healthServices}
        now={healthNow}
        value={day}
        onValueChange={setDay}
        locale="en-GB"
        labels={labels}
      />
    </div>
  )
}
