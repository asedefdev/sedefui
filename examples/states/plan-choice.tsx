"use client"

import * as React from "react"
import { PlanChoice, type PlanPeriod } from "@/registry/sedef/ui/plan-choice"
import { InLanguage, languageOf } from "../in-language"
import { languages, speak } from "../language"
import { planFeatures, planLabels, plans } from "../plan-choice"

/** A plan that is too small, for somebody who is new and pays by the year, and two plans with one to ask for. */
export function PlanChoiceStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const language = languageOf(long, arabic)
  const t = speak(language)
  const [labels, features, list] = [planLabels(language), planFeatures(language), plans(language)]
  const [value, setValue] = React.useState("start")
  const [period, setPeriod] = React.useState<PlanPeriod>("year")
  const all = {
    label: t("Plan", "Plan", "الخطة"),
    features,
    value,
    onValueChange: setValue,
    period,
    currency: "EUR",
    locale: languages[language].locale,
    labels,
  }
  return (
    <InLanguage language={language}>
      <PlanChoice {...all} plans={list} usage={{ people: 8, space: 42 }} current="start" onPeriodChange={setPeriod} />
      <PlanChoice {...all} plans={list} />
      <PlanChoice
        {...all}
        plans={[list[1]!, { ...list[2]!, price: undefined, ask: t("Ask us", "Bize sorun", "اسألنا"), id: "start" }]}
      />
    </InLanguage>
  )
}
