"use client"

import * as React from "react"
import { Trend } from "@/registry/sedef/ui/trend"
import { InLanguage, languageOf } from "../in-language"
import { languages, speak } from "../language"
import { cash, cashAhead, expectCash, shortMoney } from "../numbers"
import { trendLabels } from "../trend"

const months = Array.from({ length: 24 }, (_, at) => ({
  date: `${2025 + Math.floor(at / 12)}-${String((at % 12) + 1).padStart(2, "0")}-01`,
  value: Math.round(1200 + at * 40 + Math.sin(at / 2) * 260),
}))
const none = () => undefined
const same: string[] = []

/** The edge pulled back, months without a guess, on its way, and nothing yet. */
export function TrendStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const language = languageOf(long, arabic)
  const t = speak(language)
  const { locale } = languages[language]
  const [known, setKnown] = React.useState(26)
  const all = {
    label: t("Cash that came in", "Kasaya giren para, bütün şirketler ve bütün para birimleri", "النقد الداخل"),
    ahead: cashAhead,
    expect: expectCash,
    format: shortMoney(locale),
    locale,
    labels: trendLabels(language),
  }
  return (
    <InLanguage language={language}>
      <Trend {...all} points={cash} value={known} onValueChange={setKnown} />
      <Trend
        {...all}
        label={t("Orders by month", "Aylara göre sipariş", "الطلبات حسب الشهر")}
        points={months}
        ahead={same}
        expect={none}
        format={(value) => Math.round(value).toLocaleString(locale)}
        labels={{ ...all.labels, at: (date) => date, strange: () => "" }}
        dateFormat={{ month: "long", year: "numeric" }}
      />
      <Trend {...all} points={cash} pending />
      <div className="grid gap-8 sm:grid-cols-2">
        <Trend
          {...all}
          points={[]}
          empty={t("Nothing came in yet.", "Henüz hiçbir şey girmedi.", "لم يدخل شيء بعد.")}
        />
        <Trend {...all} points={[]} pending />
      </div>
    </InLanguage>
  )
}
