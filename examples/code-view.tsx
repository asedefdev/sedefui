"use client"

import * as React from "react"
import { type CodeFile, type CodeLines, CodeView, type CodeViewLabels } from "@/registry/sedef/ui/code-view"
import { type Language, languages, speak } from "./language"

export function codeLabels(language: Language): CodeViewLabels {
  const t = speak(language)
  const say = (value: number) => value.toLocaleString(languages[language].locale)
  return {
    file: t("Text", "Metin", "النص"),
    wrap: t("Break long lines", "Uzun satırları böl", "كسر الأسطر الطويلة"),
    line: (from, to) =>
      to
        ? t(
            `Lines ${say(from)} to ${say(to)}`,
            `${say(from)} ile ${say(to)} arası satırlar`,
            `الأسطر ${say(from)} إلى ${say(to)}`,
          )
        : t(`Line ${say(from)}`, `${say(from)}. satır`, `السطر ${say(from)}`),
    all: (count, name) =>
      t(
        `${say(count)} ${count === 1 ? "line" : "lines"} in ${name}`,
        `${name}, ${say(count)} satır`,
        `${say(count)} سطرًا في ${name}`,
      ),
    copy: (count) =>
      count === 0
        ? t("Copy all", "Hepsini kopyala", "نسخ الكل")
        : count === 1
          ? t("Copy line", "Satırı kopyala", "نسخ السطر")
          : t("Copy lines", "Satırları kopyala", "نسخ الأسطر"),
    link: t("Copy link", "Bağlantıyı kopyala", "نسخ الرابط"),
    added: t("New", "Yeni", "جديد"),
    removed: t("Old", "Eski", "قديم"),
    search: {
      name: t("Search in this text", "Bu metinde arayın", "ابحث في هذا النص"),
      found: (at, count) =>
        t(`${say(at)} of ${say(count)}`, `${say(count)} yerden ${say(at)}.`, `${say(at)} من ${say(count)}`),
      none: t("Not found", "Bulunamadı", "لا يوجد"),
      next: t("Next place", "Sonraki yer", "الموضع التالي"),
      previous: t("Previous place", "Önceki yer", "الموضع السابق"),
    },
    copied: t("Copied", "Kopyalandı", "تم النسخ"),
    refused: (keys) => t(`Press ${keys}`, `${keys} ile kopyalayın`, `اضغط ${keys}`),
  }
}
export const codeFiles: CodeFile[] = [
  {
    id: "query",
    name: "open-invoices.sql",
    short: "Query",
    text: `-- What is still open, per supplier.
select supplier.name,
       sum(invoice.amount) as open
from invoice
join supplier on supplier.id = invoice.supplier_id
where invoice.state = 'approved' and invoice.due < '2027-01-15' and invoice.hold is null and supplier.country in ('TR', 'DE', 'FR', 'PT')
group by supplier.name
order by open desc
limit 50`,
  },
  {
    id: "record",
    name: "INV-20902.json",
    short: "Record",
    text: JSON.stringify(
      {
        id: "INV-20902",
        supplier: { id: "SUP-0418", name: "Marmara Seramik", country: "TR" },
        amount: 12680,
        currency: "EUR",
        due: "2027-01-17",
        state: "approved",
        lines: [
          {
            text: "Floor tiles 60 x 60, matt, first quality, packed by 12, delivered to the site in Izmir",
            count: 480,
            price: 22.5,
          },
          { text: "Transport", count: 1, price: 1880 },
        ],
        hold: null,
      },
      null,
      2,
    ),
  },
  {
    id: "rule",
    name: "check-amount.ts",
    short: "Rule",
    text: `// Two people sign above this amount.
const limit = 250_000

export function signersOf(request: { amount: number; area: string }) {
  if (request.amount > limit) return ["finance", "board"]
  return ["finance"]
}`,
  },
]
const labels = codeLabels("en")

/** A query, a record and a rule. Press a number to mark its line, and hold Shift for more. */
export function CodeViewExample() {
  const [file, setFile] = React.useState("query")
  const [lines, setLines] = React.useState<CodeLines | undefined>([4, 6])
  return (
    <div className="w-full max-w-3xl rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <CodeView
        label="Behind the list of open invoices"
        files={codeFiles}
        value={file}
        onValueChange={setFile}
        marked={lines}
        onMarkedChange={setLines}
        linkTo={({ name }, [from, to]) => `https://example.com/code#${name}:${from}-${to}`}
        labels={labels}
      />
    </div>
  )
}
