"use client"

import * as React from "react"
import { Trend, type TrendLabels } from "@/registry/sedef/ui/trend"
import { type Language, languages, speak } from "./language"
import { cash, cashAhead, expectCash, short } from "./numbers"

export function trendLabels(language: Language): TrendLabels {
  const t = speak(language)
  const { locale } = languages[language]
  const say = (value: number) => value.toLocaleString(locale)
  return {
    known: t("Known", "Bilinen", "المعروف"),
    guess: t("Guess", "Tahmin", "التوقع"),
    guessFrom: (date) => t(`from ${date}`, `${date} sonrası`, `من ${date}`),
    strange: (count) =>
      count
        ? t(`${say(count)} not as expected`, `${say(count)} beklenmedik`, `${say(count)} غير متوقعة`)
        : t("all as expected", "hepsi beklendiği gibi", "كلها كما توقعنا"),
    at: (date) => t(`in the week of ${date}`, `${date} haftasında`, `في أسبوع ${date}`),
    expectedAt: (date, came) =>
      came
        ? t(
            `expected in the week of ${date}, it became ${came}`,
            `${date} haftası için bekleniyordu, ${came} oldu`,
            `كان متوقعًا في أسبوع ${date}، وأصبح ${came}`,
          )
        : t(`expected in the week of ${date}`, `${date} haftası için bekleniyor`, `متوقع في أسبوع ${date}`),
    ahead: ({ date, value, low, high }) =>
      t(
        `By ${date} it should be ${value}, most likely between ${low} and ${high}.`,
        `${date} itibarıyla ${value} olması bekleniyor, büyük olasılıkla ${low} ile ${high} arasında.`,
        `بحلول ${date} يُتوقع أن يصل إلى ${value}، والأرجح بين ${low} و${high}.`,
      ),
    back: ({ date, off }) =>
      t(
        `Guessed on ${date}, with only what was known then. It was ${off} off on average.`,
        `${date} günü, yalnızca o gün bilinenlerle tahmin edildi. Ortalama ${off} yanıldı.`,
        `توقع يوم ${date} بما كان معروفًا حينها فقط. أخطأ بنسبة ${off} في المتوسط.`,
      ),
    edge: t("Where the guess begins", "Tahminin başladığı yer", "حيث يبدأ التوقع"),
    date: t("Week", "Hafta", "الأسبوع"),
  }
}

/** Cash by week. Pull the edge of the plate back, and it shows what would have been guessed then. */
export function TrendExample() {
  const [known, setKnown] = React.useState(cash.length)
  return (
    <div className="w-full rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <Trend
        label="Cash that came in"
        points={cash}
        ahead={cashAhead}
        expect={expectCash}
        format={short}
        locale="en-GB"
        labels={trendLabels("en")}
        value={known}
        onValueChange={setKnown}
      />
    </div>
  )
}
