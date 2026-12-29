"use client"

import * as React from "react"
import { type TrendRow, TrendTable } from "@/registry/sedef/ui/trend-cell"
import { InLanguage, languageOf } from "../in-language"
import { languages, speak } from "../language"
import { costs, dice, shortMoney } from "../numbers"

const roll = dice(4)
const many = Array.from({ length: 2000 }, () => roll() * 40)

/** One chosen, lines that are flat, empty or very long, on its way, and nothing yet. */
export function TrendCellStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const language = languageOf(long, arabic)
  const t = speak(language)
  const { locale } = languages[language]
  const [at, setAt] = React.useState("Energy")
  const [odd, setOdd] = React.useState("flat")
  const steps = Array.from({ length: 12 }, (_, month) =>
    new Date(Date.UTC(2026, month, 1)).toLocaleDateString(locale, { month: "long", timeZone: "UTC" }),
  )
  const all = {
    label: t("Cost by kind", "Türüne göre maliyet", "التكلفة حسب النوع"),
    steps,
    format: shortMoney(locale),
    locale,
  }
  const names = long
    ? ["Yurt içi ve yurt dışı nakliye giderleri", "Hammadde", "Elektrik ve doğal gaz", "Fazla mesai", "Yazılım", "Yol"]
    : arabic
      ? ["الشحن", "المواد", "الطاقة", "العمل الإضافي", "البرمجيات", "السفر"]
      : undefined
  const rows = costs.map((row, index): TrendRow => ({
    ...row,
    name: names?.[index] ?? row.name,
    note: t(
      row.note!,
      "Temmuzdan beri artıyor. İki nakliyeci fiyatını yükseltti, aralıkta iki sevkiyat uçakla geldi.",
      "يرتفع منذ يوليو. رفع ناقلان أسعارهما، ووصلت شحنتان جوًا في ديسمبر.",
    ),
  }))
  return (
    <InLanguage language={language}>
      <TrendTable {...all} rows={rows} value={at} onValueChange={setAt} />
      <TrendTable
        {...all}
        rows={[
          { id: "flat", name: t("Rent", "Kira", "الإيجار"), values: Array.from({ length: 12 }, () => 84000) },
          { id: "zero", name: t("Fines", "Cezalar", "الغرامات"), values: Array.from({ length: 12 }, () => 0) },
          { id: "new", name: t("Heat pumps", "Isı pompaları", "المضخات"), values: [12000] },
        ]}
        value={odd}
        onValueChange={setOdd}
      />
      <TrendTable
        {...all}
        steps={many.map((_, index) => String(index + 1))}
        rows={[
          { id: "a", name: t("Every hour", "Her saat", "كل ساعة"), values: many },
          { id: "b", name: t("Backwards", "Tersten", "بالعكس"), values: [...many].reverse() },
        ]}
        onValueChange={() => {}}
        pending
      />
      <div className="grid gap-8 sm:grid-cols-2">
        <TrendTable
          {...all}
          rows={[]}
          onValueChange={() => {}}
          empty={t("No costs were booked yet.", "Henüz maliyet kaydı yok.", "لا توجد تكاليف بعد.")}
        />
        <TrendTable {...all} rows={[]} onValueChange={() => {}} pending />
      </div>
    </InLanguage>
  )
}
