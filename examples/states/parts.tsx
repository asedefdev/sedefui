"use client"

import * as React from "react"
import { Parts, partsRest } from "@/registry/sedef/ui/parts"
import { InLanguage, languageOf } from "../in-language"
import { languages, speak } from "../language"
import { dice, shortMoney } from "../numbers"
import { partsLabels } from "../parts"
import { spending } from "../spending"

const roll = dice(7)
/** A few large ones and very many small ones. */
const many = Array.from({ length: 4000 }, (_, index) => ({
  id: `C${index}`,
  name: `C-${1000 + index}`,
  value: Math.round(900000 / (index + 1) ** 0.9 + roll() * 400),
}))

/** One open inside another, the small ones open, four thousand, only two, on its way, and nothing. */
export function PartsStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const language = languageOf(long, arabic)
  const t = speak(language)
  const { locale } = languages[language]
  const items = spending(language)
  const [deep, setDeep] = React.useState([items[0]!.id, items[0]!.parts![0]!.id])
  const [small, setSmall] = React.useState<string[]>([partsRest])
  const [cost, setCost] = React.useState<string[]>([])
  const all = {
    label: t(
      "All spending in 2026",
      "2026 yılında bütün şirketlerin yaptığı harcamaların tamamı",
      "كل المصروفات في ٢٠٢٦",
    ),
    items,
    format: shortMoney(locale),
    locale,
    labels: partsLabels(language),
  }
  return (
    <InLanguage language={language}>
      <Parts {...all} value={deep} onValueChange={setDeep} />
      <Parts {...all} value={small} onValueChange={setSmall} onItemOpen={() => {}} />
      <Parts
        {...all}
        label={t("Cost centres", "Masraf yerleri", "مراكز التكلفة")}
        items={many}
        value={cost}
        onValueChange={setCost}
      />
      <Parts
        {...all}
        label={t("Two contracts", "İki sözleşme", "عقدان")}
        items={[
          {
            id: "a",
            name: t("Rent of the office in Porto", "Porto ofisinin kira sözleşmesi", "إيجار مكتب بورتو"),
            value: 940000,
          },
          { id: "b", name: t("Parking", "Otopark", "موقف السيارات"), value: 11000 },
        ]}
        value={[]}
        onValueChange={() => {}}
      />
      <Parts {...all} value={[]} onValueChange={() => {}} pending />
      <Parts
        {...all}
        items={[]}
        value={[]}
        onValueChange={() => {}}
        empty={t("Nothing was spent yet.", "Henüz harcama yok.", "لا توجد مصروفات بعد.")}
      />
    </InLanguage>
  )
}
