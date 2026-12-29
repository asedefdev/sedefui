"use client"

import * as React from "react"
import {
  AskTemplate,
  AskTemplateMaker,
  type AskBlank,
  type AskTemplateLabels,
  type AskTemplateProps,
} from "@/registry/sedef/ui/ask-template"
import { InLanguage, languageOf } from "../in-language"
import { languages, speak } from "../language"

function Filled({
  start,
  waits = false,
  ...props
}: { start: Record<string, string>; waits?: boolean } & Pick<AskTemplateProps, "sentence" | "blanks" | "labels">) {
  const [value, setValue] = React.useState(start)
  return (
    <AskTemplate
      {...props}
      value={value}
      onValueChange={setValue}
      onAsk={() => (waits ? new Promise(() => {}) : undefined)}
    />
  )
}

/** Empty, half filled, full with a long name, one that waits, one without blanks, making one, and both in a narrow place. */
export function AskTemplateStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const language = languageOf(long, arabic)
  const t = speak(language)
  const { locale } = languages[language]
  const labels: AskTemplateLabels = {
    ask: t("Ask Ledger", "Ledger'dan iste", "اسأل Ledger"),
    missing: (names) => {
      const all = new Intl.ListFormat(locale, { type: "conjunction" }).format(names)
      return t(`Still missing: ${all}`, `Göndermeden önce doldurmanız gerekenler: ${all}`, `ينقص: ${all}`)
    },
    ready: t("Nothing is missing", "Eksik bir şey yok, gönderebilirsiniz", "لا ينقص شيء"),
  }
  const sentence = t(
    "Compare the prices of {supplier} in {month} with the contract.",
    "{supplier} firmasının {month} ayında kestiği bütün faturalardaki fiyatları sözleşmedekilerle karşılaştır.",
    "قارن أسعار {supplier} في {month} بالعقد.",
  )
  const blanks: AskBlank[] = [
    { id: "supplier", name: t("supplier", "tedarikçinin adı", "المورّد") },
    {
      id: "month",
      name: t("month", "hangi ay", "الشهر"),
      options: [t("November", "Kasım", "نوفمبر"), t("December", "Aralık", "ديسمبر")],
    },
  ]
  const month = t("December", "Aralık", "ديسمبر")
  const card = "rounded-3xl bg-card p-(--space-inset) shadow-raised"
  const all = { sentence, blanks, labels }
  const maker = (
    <AskTemplateMaker
      text={t(
        "Send Marta Nowak the open invoices of Brightwater Oy, sorted by due date.",
        "Marta Nowak'a Kuzey Yıldızı Uluslararası Taşımacılık'ın açık faturalarını vade sırasıyla gönder, 200 €'nun altındakileri çıkar.",
        "أرسل إلى Marta Nowak الفواتير المفتوحة لشركة Brightwater، مرتبة حسب الاستحقاق.",
      )}
      onKeep={() => {}}
      labels={{
        how: t(
          "Press the words that change each time.",
          "Her seferinde değişen kelimelere basın. Birkaç kelimeyi tek boşluk yapmak için üzerlerinden çekin.",
          "اضغط على الكلمات التي تتغير كل مرة.",
        ),
        count: (count) => {
          const n = new Intl.NumberFormat(locale).format(count)
          return t(count === 1 ? "1 blank" : `${n} blanks`, `${n} boşluk`, `${n} فراغات`)
        },
        keep: t("Keep it as a template", "Şablon olarak sakla", "احفظه كقالب"),
      }}
    />
  )
  const name = t(
    "Hansa Spedition",
    "Kuzey Yıldızı Uluslararası Taşımacılık ve Dış Ticaret Anonim Şirketi",
    "شركة النقل الشمالية",
  )
  return (
    <InLanguage language={language}>
      <div className={card}>
        <Filled {...all} start={{}} />
      </div>
      <div className={card}>
        <Filled {...all} start={{ month }} />
      </div>
      <div className={card}>
        <Filled {...all} start={{ supplier: name, month }} waits />
      </div>
      <div className={card}>
        <AskTemplate
          sentence={t("Close the cash book of today.", "Bugünün kasasını kapat.", "أغلق دفتر النقد اليوم.")}
          blanks={[]}
          value={{}}
          onValueChange={() => {}}
          onAsk={() => {}}
          labels={labels}
        />
      </div>
      <div className={card}>{maker}</div>
      <div className={`w-88 max-w-full ${card}`}>
        <Filled {...all} start={{ supplier: name }} />
      </div>
      <div className={`w-88 max-w-full ${card}`}>{maker}</div>
    </InLanguage>
  )
}
