"use client"

import * as React from "react"
import { type RecordField, RecordFields, type RecordLabels } from "@/registry/sedef/ui/record"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/sedef/ui/select"
import { languages, speak } from "../language"
import { recordLabels } from "../record"
import { InLanguage, languageOf } from "../in-language"

const tr: RecordLabels = {
  empty: (count) => `${count} alan boş`,
  full: "Bütün alanlar dolu",
  hint: "Buraya yaz",
  source: (name) => `kaynak: ${name}`,
}
const ar: RecordLabels = {
  empty: (count) => `${count} فارغة`,
  full: "كل الحقول مكتملة",
  hint: "اكتب هنا",
  source: (name) => `من ${name}`,
}

/** At work with a choice, a value that was not taken, everything only to read, and a new record that is still empty. */
export function RecordStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const language = languageOf(long, arabic)
  const say = speak(language)
  const terms = [30, 45, 60].map((days) => ({
    value: String(days),
    label: say(`${days} days`, `Fatura tarihinden sonra ${days} gün`, `${days} يومًا`),
  }))
  const [chosen, choose] = React.useState("30")
  const fields: RecordField[] = [
    {
      id: "name",
      name: say("Name", "Ticaret unvanı", "الاسم"),
      value: say(
        "Nordwerk Metall GmbH",
        "Marmara Seramik Karo Porselen Sanayi, İthalat, İhracat ve Dış Ticaret Anonim Şirketi",
        "شركة النور للتجارة",
      ),
      by: say("Lena Vogt, 12 Dec", "Lena Vogt, 12 Aralık 2026 Cumartesi günü", "لينا فوغت، ١٢ ديسمبر"),
      wide: true,
    },
    {
      id: "tax",
      name: say("Tax number", "Vergi kimlik numarası", "الرقم الضريبي"),
      value: "6130458822",
      source: say("the tax office", "Gelir İdaresi Başkanlığı", "مصلحة الضرائب"),
    },
    {
      id: "terms",
      name: say("Payment terms", "Ödeme vadesi", "شروط الدفع"),
      value: chosen,
      control: (id) => (
        <Select items={terms} value={chosen} onValueChange={(value) => choose(value as string)}>
          <SelectTrigger id={id}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {terms.map(({ value, label }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ),
    },
    {
      id: "contact",
      name: say("Contact", "Görüşülecek kişi", "جهة الاتصال"),
      value: say("Jonas Reuter", "Selin Aras Karamanlıoğlu", "سارة المنصوري"),
      by: say("Ledger, from an e-mail", "Ledger, 21 Aralık tarihli e-postadan", "ليدجر، من بريد"),
      agent: true,
    },
    {
      id: "note",
      name: say("Note", "Not", "ملاحظة"),
      value: say(
        "Deliveries only before noon.\nAsk for the ramp on the north side.",
        "Teslimat yalnızca öğleden önce kabul ediliyor, sonrasında depo kapalı oluyor.\nKuzey tarafındaki rampayı sormak gerekiyor.",
        "التسليم قبل الظهر فقط.\nاسأل عن المنحدر الشمالي.",
      ),
      long: true,
    },
    { id: "fax", name: say("Fax", "Faks numarası", "الفاكس"), value: "" },
    { id: "site", name: say("Website", "İnternet sitesinin adresi", "الموقع"), value: "" },
  ]
  const [values, setValues] = React.useState<Record<string, string>>({})
  const now = fields.map((one) => ({ ...one, value: values[one.id] ?? one.value }))
  const usual = {
    label: fields[0]!.value,
    locale: languages[language].locale,
    labels: { en: recordLabels, tr, ar }[language],
    onSave: (id: string, value: string) => setValues({ ...values, [id]: value }),
  }
  const error = say("Nobody has this name", "Bu adda bir kişi bulunamadı", "لا أحد بهذا الاسم")
  return (
    <InLanguage language={language}>
      <div className="flex max-w-2xl flex-col gap-14">
        <RecordFields {...usual} fields={now} />
        <RecordFields {...usual} fields={now.map((one) => (one.id === "contact" ? { ...one, error } : one))} />
        <RecordFields {...usual} fields={now.filter(({ control }) => !control)} onSave={undefined} />
        <RecordFields {...usual} fields={fields.map(({ id, name, long }) => ({ id, name, long, value: "" }))} />
      </div>
    </InLanguage>
  )
}
