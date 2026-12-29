"use client"

import * as React from "react"
import { ReadBy, type ReadByLabels, type Reader } from "@/registry/sedef/ui/read-by"
import { type Language, languages, speak } from "./language"
import { useSeen } from "./play"

export function readByLabels(language: Language): ReadByLabels {
  const t = speak(language)
  const say = (value: number) => value.toLocaleString(languages[language].locale)
  return {
    standing: (read, all) =>
      read === all
        ? t("Everybody has read it", "Herkes okudu", "قرأه الجميع")
        : read === 0
          ? t("Nobody has read it yet", "Henüz kimse okumadı", "لم يقرأه أحد بعد")
          : t(
              `${say(read)} of ${say(all)} have read it`,
              `${say(all)} kişiden ${say(read)} kişi okudu`,
              `قرأه ${say(read)} من ${say(all)}`,
            ),
    waiting: t("Not yet", "Henüz okumayanlar", "لم يقرؤوه بعد"),
    read: t("Read", "Okuyanlar", "قرؤوه"),
    remind: (count) =>
      t(
        count === 1 ? "Remind 1 person" : `Remind ${say(count)} people`,
        `${say(count)} kişiye hatırlat`,
        `ذكّر ${say(count)}`,
      ),
    more: (count) => t(`and ${say(count)} more`, `ve ${say(count)} kişi daha`, `و${say(count)} آخرون`),
  }
}
export function shift(language: Language): Reader[] {
  const t = speak(language)
  const today = (time: string) => t(`Today, ${time}`, `Bugün ${time}`, `اليوم ${time}`)
  return [
    { id: "lena", name: "Lena Vogt", read: today("08:04") },
    { id: "omar", name: "Omar Haddad", read: today("08:11") },
    { id: "marta", name: "Marta Nowak" },
    { id: "ines", name: "Inês Duarte", read: today("08:32") },
    { id: "deniz", name: "Deniz Kaya" },
    { id: "pavel", name: "Pavel Horák", reminded: t("Reminded yesterday", "Dün hatırlatıldı", "ذُكّر أمس") },
  ]
}

/** Press the line for the names. Somebody reads it while you look. */
export function ReadByExample() {
  const labels = React.useMemo(() => readByLabels("en"), [])
  const [people, setPeople] = React.useState(() => shift("en"))
  const [ref, isSeen] = useSeen<HTMLDivElement>()
  React.useEffect(() => {
    if (!isSeen) return
    const timer = setTimeout(
      () => setPeople((all) => all.map((one) => (one.id === "deniz" ? { ...one, read: "Just now" } : one))),
      4000,
    )
    return () => clearTimeout(timer)
  }, [isSeen])
  return (
    <div ref={ref} className="w-full max-w-lg rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <p className="text-lg font-medium text-pretty">From 11 January the second shift starts at 14:00</p>
      <p className="mt-2 text-sm text-pretty text-muted-foreground">
        The gate opens fifteen minutes earlier. Whoever comes by train can leave ten minutes before the end.
      </p>
      <ReadBy
        people={people}
        onRemind={async (ids) => {
          await new Promise((done) => setTimeout(done, 500))
          setPeople((all) => all.map((one) => (ids.includes(one.id) ? { ...one, reminded: "Reminded just now" } : one)))
        }}
        labels={labels}
        className="-ms-2 mt-4"
      />
    </div>
  )
}
