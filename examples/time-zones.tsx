"use client"

import * as React from "react"
import { TimeZones, type TimeZonesLabels, type TimeZonesPlace } from "@/registry/sedef/ui/time-zones"
import { type Language, languages, speak } from "./language"

/** Offices of one company. */
export function zonePlaces(language: Language = "en"): TimeZonesPlace[] {
  const t = speak(language)
  return [
    {
      id: "izmir",
      name: t("İzmir", "İzmir", "إزمير"),
      zone: "Europe/Istanbul",
      work: ["08:30", "17:30"],
      at: [38.42, 27.14],
    },
    { id: "berlin", name: t("Berlin", "Berlin", "برلين"), zone: "Europe/Berlin", at: [52.52, 13.4] },
    { id: "dubai", name: t("Dubai", "Dubai", "دبي"), zone: "Asia/Dubai", work: ["08:00", "17:00"], at: [25.2, 55.27] },
    { id: "pune", name: t("Pune", "Pune", "بونه"), zone: "Asia/Kolkata", work: ["09:30", "18:30"], at: [18.52, 73.86] },
    { id: "toronto", name: t("Toronto", "Toronto", "تورونتو"), zone: "America/Toronto", at: [43.65, -79.38] },
  ]
}
/** The words of the example. */
export function timeZonesWords(language: Language) {
  const t = speak(language)
  const { locale } = languages[language]
  const list = (all: string[]) => new Intl.ListFormat(locale, { type: "conjunction" }).format(all)
  const labels: TimeZonesLabels = {
    time: t("Time of the meeting", "Toplantı saati", "وقت الاجتماع"),
    states: {
      work: t("at work", "işte", "في العمل"),
      awake: t("awake", "uyanık", "مستيقظون"),
      asleep: t("asleep", "uykuda", "نائمون"),
    },
    sentence: ({ atWork, awake, asleep }) => {
      if (!awake.length && !asleep.length) return t("Everybody is at work.", "Herkes işte.", "الجميع في العمل.")
      if (!asleep.length)
        return atWork.length
          ? t(
              `Everybody is awake, ${list(awake)} not at work.`,
              `Herkes uyanık, ${list(awake)} iş saati dışında.`,
              `الجميع مستيقظون، ${list(awake)} خارج ساعات العمل.`,
            )
          : t(
              "Everybody is awake, nobody at work.",
              "Herkes uyanık, kimse işte değil.",
              "الجميع مستيقظون، ولا أحد في العمل.",
            )
      return t(`Asleep: ${list(asleep)}.`, `Uykuda: ${list(asleep)}.`, `نائمون: ${list(asleep)}.`)
    },
    best: ({ from, to, isWork }) =>
      t(
        `Everybody is ${isWork ? "at work" : "awake"} from ${from} to ${to}`,
        `${from} – ${to} arasında herkes ${isWork ? "işte" : "uyanık"}`,
        `الجميع ${isWork ? "في العمل" : "مستيقظون"} من ${from} إلى ${to}`,
      ),
    never: t(
      "On this day there is no time that suits everybody.",
      "Bu gün herkese uyan bir saat yok.",
      "لا يوجد في هذا اليوم وقت يناسب الجميع.",
    ),
    change: (minutes) =>
      t(
        `clocks go ${Math.abs(minutes) / 60} h ${minutes > 0 ? "forward" : "back"}`,
        `saatler ${Math.abs(minutes / 60).toLocaleString(locale)} sa ${minutes > 0 ? "ileri" : "geri"}`,
        `${minutes > 0 ? "تتقدم" : "تتأخر"} الساعة ${Math.abs(minutes / 60).toLocaleString(locale)} س`,
      ),
  }
  return { label: t("Our offices", "Ofislerimiz", "مكاتبنا"), locale, labels }
}

/** Pull the plate over the day: it is the same hour everywhere. */
export function TimeZonesExample() {
  const [words, places] = React.useMemo(() => [timeZonesWords("en"), zonePlaces()], [])
  const [value, setValue] = React.useState("2027-03-24T12:00:00.000Z")
  return (
    <div className="w-full max-w-4xl rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <TimeZones {...words} places={places} value={value} onValueChange={setValue} />
    </div>
  )
}
