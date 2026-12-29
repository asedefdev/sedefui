"use client"

import * as React from "react"
import { CompareLines, type CompareLinesLabels } from "@/registry/sedef/ui/compare-lines"
import { branches, branchWeeks } from "./branches"
import { type Language, languages, speak } from "./language"
import { short } from "./numbers"

export function compareLabels(language: Language): CompareLinesLabels {
  const t = speak(language)
  const { locale } = languages[language]
  const say = (value: number) => value.toLocaleString(locale)
  const nth = (place: number) =>
    `${place}${{ one: "st", two: "nd", few: "rd", other: "th" }[new Intl.PluralRules("en", { type: "ordinal" }).select(place) as "one"]}`
  return {
    amounts: t("Amounts", "Tutarlar", "المبالغ"),
    change: t("Same start", "Aynı başlangıç", "بداية واحدة"),
    by: t("How to compare", "Nasıl karşılaştırılsın", "طريقة المقارنة"),
    start: t("Where all begin", "Hepsinin başladığı yer", "حيث يبدأ الجميع"),
    at: (date, since) =>
      since
        ? t(
            `in the week of ${date}, compared with ${since}`,
            `${date} haftasında, ${since} haftasına göre`,
            `في أسبوع ${date} مقارنةً بأسبوع ${since}`,
          )
        : t(`in the week of ${date}`, `${date} haftasında`, `في أسبوع ${date}`),
    rank: ({ place, count }) =>
      t(
        `${nth(place)} of ${say(count)}`,
        `${say(count)} şubede ${say(place)}. sırada`,
        `المرتبة ${say(place)} من ${say(count)}`,
      ),
    date: t("Week", "Hafta", "الأسبوع"),
  }
}

/** Orders of every branch. Press a name to bring its line to the front, or let all of them begin at the same point. */
export function CompareLinesExample() {
  const [branch, setBranch] = React.useState("İzmir")
  const [start, setStart] = React.useState<number>()
  return (
    <div className="w-full rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <CompareLines
        label="Orders"
        dates={branchWeeks}
        lines={branches}
        format={short}
        locale="en-GB"
        labels={compareLabels("en")}
        value={branch}
        onValueChange={setBranch}
        start={start}
        onStartChange={setStart}
      />
    </div>
  )
}
