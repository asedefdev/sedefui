"use client"

import * as React from "react"
import { CompareLines } from "@/registry/sedef/ui/compare-lines"
import { branches, branchWeeks, moreBranches } from "../branches"
import { compareLabels } from "../compare-lines"
import { InLanguage, languageOf } from "../in-language"
import { languages, speak } from "../language"
import { shortMoney } from "../numbers"

/** All from the same start, twelve close to each other, one alone and without a choice, on its way, and nothing. */
export function CompareLinesStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const language = languageOf(long, arabic)
  const t = speak(language)
  const { locale } = languages[language]
  const [one, setOne] = React.useState("Bergamo")
  const [start, setStart] = React.useState<number | undefined>(8)
  const [other, setOther] = React.useState("Aarhus")
  const [from, setFrom] = React.useState<number>()
  const named = branches.map((line, index) =>
    long && index % 2 ? { ...line, name: `${line.name} Bölge Müdürlüğü ve Lojistik Merkezi` } : line,
  )
  const all = {
    label: t("Orders", "Şubelere göre haftalık sipariş tutarı", "الطلبات"),
    dates: branchWeeks,
    lines: named,
    format: shortMoney(locale),
    locale,
    labels: compareLabels(language),
  }
  return (
    <InLanguage language={language}>
      <CompareLines {...all} value={one} onValueChange={setOne} start={start} onStartChange={setStart} />
      <CompareLines
        {...all}
        lines={moreBranches}
        value={other}
        onValueChange={setOther}
        start={from}
        onStartChange={setFrom}
      />
      <CompareLines {...all} lines={branches.slice(0, 1)} onValueChange={() => {}} />
      <CompareLines {...all} onValueChange={() => {}} pending />
      <CompareLines
        {...all}
        lines={[]}
        onValueChange={() => {}}
        empty={t("There is nothing to compare yet.", "Henüz karşılaştıracak bir şey yok.", "لا يوجد ما يُقارن بعد.")}
      />
    </InLanguage>
  )
}
