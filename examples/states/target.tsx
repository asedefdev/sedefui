"use client"

import * as React from "react"
import { Target, TargetLine } from "@/registry/sedef/ui/target"
import { InLanguage, languageOf } from "../in-language"
import { languages, speak } from "../language"
import { shortMoney } from "../numbers"
import { targetLabels } from "../target"

/** Reached early, short, behind you, on the last day, and nothing at all. */
export function TargetStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const language = languageOf(long, arabic)
  const t = speak(language)
  const { locale } = languages[language]
  const [target, setTarget] = React.useState(55e6)
  const paces = [
    { id: "days", name: t("Last 30 days", "Son 30 gün", "آخر ٣٠ يومًا"), perDay: 154000 },
    { id: "year", name: t("Whole year", "Bütün yıl", "العام كله"), perDay: 178000 },
  ]
  const all = {
    label: t("Revenue, fiscal 2027", "Gelir, 2027 mali yılı, bütün şirketler", "الإيرادات، السنة المالية ٢٠٢٧"),
    to: "2027-03-31",
    today: "2026-12-28",
    format: shortMoney(locale),
    locale,
    labels: targetLabels(language),
  }
  return (
    <InLanguage language={language}>
      <Target {...all} done={48.2e6} plan={41e6} value={target} onValueChange={setTarget} step={500000} paces={paces} />
      <div className="grid gap-8 md:grid-cols-2">
        <Target {...all} done={4.2e6} plan={48e6} value={65e6} paces={paces.slice(0, 1)} />
        <Target {...all} done={66e6} value={65e6} paces={paces.slice(0, 1)} />
        <Target {...all} today="2027-03-31" done={61e6} plan={65e6} value={65e6} paces={paces.slice(0, 1)} />
        <Target {...all} done={0} plan={0} value={65e6} paces={[{ id: "none", name: "", perDay: 0 }]} />
      </div>
      <div className="grid gap-8 md:grid-cols-3">
        <TargetLine {...all} done={48.2e6} target={65e6} perDay={154000} />
        <TargetLine {...all} done={48.2e6} target={55e6} perDay={154000} />
        <TargetLine {...all} done={66e6} target={65e6} perDay={154000} />
      </div>
    </InLanguage>
  )
}
