"use client"

import * as React from "react"
import { Target, TargetLine, type TargetLabels, type TargetLineLabels } from "@/registry/sedef/ui/target"
import { type Language, languages, speak } from "./language"
import { short } from "./numbers"

export function targetLabels(language: Language): TargetLabels {
  const t = speak(language)
  const { locale } = languages[language]
  const say = (value: number) => value.toLocaleString(locale)
  return {
    of: (target) => t(`of ${target}`, `/ ${target}`, `من ${target}`),
    done: t("The target is reached.", "Hedefe ulaşıldı.", "تحقق الهدف."),
    early: ({ date, days }) =>
      t(
        `At this pace it is reached on ${date}, ${say(days)} ${days === 1 ? "day" : "days"} early.`,
        `Bu hızla ${date} günü, ${say(days)} gün erken ulaşılır.`,
        `بهذه الوتيرة يتحقق يوم ${date}، قبل الموعد بـ ${say(days)} يومًا.`,
      ),
    short: ({ date, end, gap }) =>
      t(
        `At this pace it ends at ${end} on ${date}, ${gap} short.`,
        `Bu hızla ${date} günü ${end} olur, ${gap} eksik kalır.`,
        `بهذه الوتيرة يصل إلى ${end} يوم ${date}، وينقصه ${gap}.`,
      ),
    pace: t("Pace of", "Hızın ölçüldüğü süre", "الوتيرة خلال"),
    plan: t("the plan for today", "bugün için plan", "خطة اليوم"),
    target: t("target", "hedef", "الهدف"),
    perDay: ({ now, needs, isEnough }) =>
      `${t(`${now} comes in on a day.`, `Günde ${now} geliyor.`, `يدخل ${now} في اليوم.`)} ${
        !needs
          ? ""
          : isEnough
            ? t(`${needs} would be enough.`, `${needs} yeterdi.`, `ويكفي ${needs}.`)
            : t(`It would take ${needs}.`, `${needs} gerekiyor.`, `والمطلوب ${needs}.`)
      }`,
  }
}
export const lineLabels: TargetLineLabels = {
  of: (target) => `of ${target}`,
  done: "Reached",
  early: ({ date }) => `Reached on ${date} at this pace`,
  short: ({ gap }) => `Ends ${gap} short at this pace`,
}

const year = { to: "2027-03-31", today: "2026-12-28", format: short, locale: "en-GB" }
const countries = [
  { label: "Türkiye", done: 21.4e6, target: 26e6, perDay: 71000 },
  { label: "Germany", done: 14.1e6, target: 21e6, perDay: 52000 },
  { label: "France", done: 7.9e6, target: 10e6, perDay: 24000 },
  { label: "UAE", done: 4.8e6, target: 8e6, perDay: 21000 },
]

/** The revenue of a year, and of each country. Pull the target to see what another one would ask for. */
export function TargetExample() {
  const [target, setTarget] = React.useState(65e6)
  return (
    <div className="@container w-full">
      <div className="grid gap-(--space-section) @4xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div className="flex rounded-3xl bg-card p-(--space-inset) shadow-raised">
          <Target
            {...year}
            className="flex-1"
            label="Revenue, fiscal 2027"
            done={48.2e6}
            plan={48.6e6}
            value={target}
            onValueChange={setTarget}
            step={500000}
            paces={[
              { id: "days", name: "Last 30 days", perDay: 154000 },
              { id: "year", name: "Whole year", perDay: 178000 },
            ]}
            labels={targetLabels("en")}
          />
        </div>
        <div className="flex flex-col justify-between gap-(--space-stack) rounded-3xl bg-card p-(--space-inset) shadow-raised">
          {countries.map((one) => (
            <TargetLine key={one.label} {...year} {...one} labels={lineLabels} />
          ))}
        </div>
      </div>
    </div>
  )
}
