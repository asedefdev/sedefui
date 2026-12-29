"use client"

import * as React from "react"
import { type FoundLines, type LineItem, LineItems, type LineItemsProps } from "@/registry/sedef/ui/line-items"
import { lineLabels } from "../line-items"

function One({
  start,
  read,
  ...props
}: Omit<LineItemsProps, "value" | "onValueChange"> & { start: LineItem[]; read?: FoundLines }) {
  const [lines, setLines] = React.useState(start)
  const [found, setFound] = React.useState(read)
  return (
    <div className="min-w-0 rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <LineItems
        value={lines}
        onValueChange={setLines}
        found={found}
        onSettle={(ids) => setFound((now) => now && { ...now, lines: now.lines.filter(({ id }) => !ids.includes(id)) })}
        {...props}
      />
    </div>
  )
}

/** With what an agent has read, with nothing in it, only to be read, and without taxes in a currency that has no cents. */
export function LineItemsStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const t = (tr: string, en: string, ar: string) => (arabic ? ar : long ? tr : en)
  const language = arabic ? "ar" : long ? "tr" : "en"
  const percent = (rate: number) => t(`%${rate}`, `${rate}%`, `٪${rate.toLocaleString("ar-EG")}`)
  const taxes = [20, 10, 1].map((rate) => ({ id: String(rate), name: percent(rate), rate }))
  const hours = t("saat", "h", "ساعة")
  const lines: LineItem[] = [
    {
      id: "a",
      text: t(
        "Bilecik fabrikası 3 numaralı hattaki santrifüj pompanın yerinde bakımı",
        "Overhaul of pump P-204",
        "صيانة المضخة رقم ٢٠٤",
      ),
      quantity: 14,
      unit: hours,
      price: 9200000,
      tax: "20",
    },
    {
      id: "b",
      text: t("Paslanmaz çelik rulman 6204-2RS", "Bearing 6204-2RS", "محمل كروي"),
      quantity: 1250,
      unit: t("adet", "pcs", "قطعة"),
      price: 1240,
      discount: 12.5,
      tax: "10",
    },
  ]
  const read: FoundLines = {
    by: t("Defter", "Ledger", "دفتر"),
    from: t("is-emri-1182.pdf", "work-sheet-1182.pdf", "أمر-العمل.pdf"),
    lines: [
      { id: "c", text: t("Conta takımı DN80", "Seal kit DN80", "طقم حلقات"), quantity: 6, price: 4850, tax: "20" },
      {
        id: "d",
        text: t("Mobil vinç", "Mobile crane", "رافعة متحركة"),
        quantity: 1,
        price: 118000,
        tax: "20",
        doubt: t(
          "Tarama burada silik. Fiyat 1.780,00 da olabilir.",
          "The scan is faint here. The price could also be 1,780.00.",
          "النص باهت هنا. قد يكون السعر ١٬٧٨٠٫٠٠.",
        ),
      },
    ],
  }
  const shared = {
    label: t("Fatura satırları", "Lines of the invoice", "أسطر الفاتورة"),
    taxes,
    hasDiscounts: true,
    currency: arabic || !long ? "EUR" : "TRY",
    locale: arabic ? "ar-EG" : long ? "tr-TR" : "en-GB",
    labels: lineLabels(language),
  }
  return (
    <div dir={arabic ? "rtl" : undefined} className="flex flex-col gap-6">
      <One {...shared} start={lines} read={read} />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <One {...shared} start={[]} />
        <One {...shared} start={lines} disabled />
        <One
          {...shared}
          start={lines.map((line) => ({ ...line, discount: null }))}
          taxes={undefined}
          hasDiscounts={false}
          currency="JPY"
        />
        <div className="w-80 max-w-full">
          <One {...shared} start={lines} read={read} />
        </div>
      </div>
    </div>
  )
}
