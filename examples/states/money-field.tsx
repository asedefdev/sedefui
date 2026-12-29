"use client"

import * as React from "react"
import { MoneyField } from "@/registry/sedef/ui/money-field"

export function MoneyFieldStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const t = (tr: string, en: string, ar: string) => (arabic ? ar : long ? tr : en)
  const labels = {
    currency: (name: string) => t(`Para birimi, ${name}`, `Currency, ${name}`, `العملة، ${name}`),
    empty: t("Tutar burada yazıyla görünür", "The amount in words stands here", "يظهر المبلغ هنا كتابةً"),
  }
  const [currency, setCurrency] = React.useState("TRY")
  const same = { labels, locale: t("tr", "en", "ar"), currency, currencies: ["TRY", "EUR", "USD", "JPY"] }
  const label = t("Ödenecek tutar", "Amount to pay", "المبلغ")
  return (
    <div className="grid max-w-3xl items-start gap-8 sm:grid-cols-2">
      <MoneyField {...same} onCurrencyChange={setCurrency} label={label} />
      <MoneyField
        {...same}
        onCurrencyChange={setCurrency}
        label={label}
        defaultValue={long ? 987654321987.65 : 1234.5}
        note={t(
          "10.000 lirayı geçen ödemeleri bir kişinin daha onaylaması gerekir",
          "Somebody else has to say yes too",
          "يجب أن يوافق شخص آخر أيضًا",
        )}
      />
      <MoneyField
        {...same}
        label={label}
        defaultValue={52000}
        error={t(
          "Fatura yalnızca 48.210 lira, bundan fazlası tutulamaz",
          "The invoice is only 48,210",
          "الفاتورة 48,210 فقط",
        )}
      />
      <MoneyField {...same} onCurrencyChange={setCurrency} label={label} defaultValue={7425} disabled />
      <MoneyField
        {...same}
        negative
        onCurrencyChange={setCurrency}
        label={t("İade faturasının tutarı", "Amount of the credit note", "مبلغ إشعار الدائن")}
        defaultValue={-1250.5}
      />
      <MoneyField
        {...same}
        currency="KWD"
        label={t("Kuveyt’e ödenecek tutar", "Amount for Kuwait", "المبلغ بالدينار")}
        defaultValue={12400.25}
      />
    </div>
  )
}
