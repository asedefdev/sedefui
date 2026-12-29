"use client"

import * as React from "react"
import { Export, type ExportChoice, type ExportLabels, type ExportProps } from "@/registry/sedef/ui/export"
import { exportLabels } from "../export"
import { type Language, languages, speak } from "../language"
import { InLanguage, languageOf } from "../in-language"

const labels: Record<"en" | "tr" | "ar", ExportLabels> = {
  en: exportLabels,
  tr: {
    rows: "Hangi satırlar",
    columns: (count) => `${count} sütun`,
    secret: (names) => `${names} gizli bilgi içeriyor.`,
    noSecret: "Dosyada gizli bir bilgi yok.",
    secrets: "Gizli sütunlar nasıl çıksın",
    cover: "Üstünü ört",
    show: "Olduğu gibi bırak",
    format: "Dosya biçimi",
    action: (rows) => `${rows} satırı dışa aktar`,
    again: "Yeniden dışa aktar",
    progress: "Dışa aktarma",
    count: (done, total) => `${total} faturanın ${done} tanesi yazıldı`,
    waiting: (total) => `${total} fatura`,
  },
  ar: {
    rows: "أي صفوف",
    columns: (count) => `${count} أعمدة`,
    secret: (names) => `${names}: بيانات خاصة.`,
    noSecret: "لا شيء خاص فيه.",
    secrets: "الأعمدة الخاصة",
    cover: "إخفاء",
    show: "كما هي",
    format: "الصيغة",
    action: (rows) => `تصدير ${rows} صف`,
    again: "تصدير مجددًا",
    progress: "التصدير",
    count: (done, total) => `${done} من ${total} فاتورة`,
    waiting: (total) => `${total} فاتورة`,
  },
}

function wordsOf(language: Language) {
  const say = speak(language)
  const columns = [
    { id: "id", name: say("Invoice", "Fatura numarası", "الفاتورة") },
    { id: "supplier", name: say("Supplier", "Tedarikçinin ticaret unvanı", "المورد") },
    { id: "amount", name: say("Amount", "Vergiler dahil tutar", "المبلغ") },
    { id: "due", name: say("Due", "Son ödeme tarihi", "الاستحقاق") },
    {
      id: "iban",
      name: say("IBAN", "IBAN", "الآيبان"),
      secret: say("A bank account", "Bir banka hesabı", "حساب مصرفي"),
    },
    {
      id: "contact",
      name: say("Contact", "İlgili kişi", "جهة الاتصال"),
      secret: say("Names a person", "Bir kişiyi adıyla anar", "يذكر شخصًا"),
    },
  ]
  const many = Array.from({ length: 42 }, (_, index) => ({
    id: String(index),
    name: `${say("Column", "Sütun", "العمود")} ${(index + 1).toLocaleString(languages[language].locale)}`,
  }))
  const scopes = [
    { id: "chosen", name: say("chosen", "seçili satırlar", "محددة"), rows: 0 },
    { id: "view", name: say("in this view", "bu görünümde kalanlar", "في هذا العرض"), rows: 3118 },
    { id: "all", name: say("all there are", "kayıtlı olanların hepsi", "كلها"), rows: 100000 },
  ]
  const note = say("About 0.3 MB.", "Yaklaşık 0,3 MB. Kimin aldığı kayda geçer.", "حوالي ٠٫٣ م.ب.")
  const ready = say("invoices.xlsx is ready.", "faturalar.xlsx hazır. 30 gün boyunca saklanır.", "الملف جاهز.")
  return { columns, many, note, scopes, ready }
}

function One({
  language,
  start,
  ...props
}: Partial<ExportProps> & { start?: Partial<ExportChoice> } & { language: Language }) {
  const { columns, note, scopes } = wordsOf(language)
  const [value, setValue] = React.useState<ExportChoice>({
    scope: "view",
    columns: (props.columns ?? columns).map(({ id }) => id),
    covered: true,
    format: "xlsx",
    ...start,
  })
  return (
    <Export
      scopes={scopes}
      columns={columns}
      formats={[
        { id: "xlsx", name: "Excel" },
        { id: "csv", name: "CSV" },
      ]}
      note={note}
      locale={languages[language].locale}
      labels={labels[language]}
      {...props}
      value={value}
      onValueChange={setValue}
      onExport={() => {}}
    />
  )
}

/** Before, on its way, over, without a column, and a table with many columns. */
export function ExportStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const language = languageOf(long, arabic)
  const { many, ready } = wordsOf(language)
  return (
    <InLanguage language={language}>
      <div className="flex max-w-lg flex-col gap-16">
        <One language={language} />
        <One language={language} done={1240} />
        <One language={language} done={3118} start={{ covered: false }} note={ready} />
        <One language={language} start={{ columns: [] }} />
        <One language={language} columns={many} />
      </div>
    </InLanguage>
  )
}
