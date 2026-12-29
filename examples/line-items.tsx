"use client"

import * as React from "react"
import {
  type FoundLines,
  type LineItem,
  LineItems,
  type LineItemsLabels,
  type LineTax,
} from "@/registry/sedef/ui/line-items"
import { type Language, speak } from "./language"

export function lineLabels(language: Language): LineItemsLabels {
  const t = speak(language)
  return {
    text: t("What", "Ne", "البيان"),
    quantity: t("Quantity", "Miktar", "الكمية"),
    price: t("Price", "Fiyat", "السعر"),
    discount: t("Off", "İndirim", "خصم"),
    tax: t("VAT", "KDV", "الضريبة"),
    otherTax: t("Another VAT for a line", "Bir satıra başka KDV", "ضريبة أخرى لأحد الأسطر"),
    amount: t("Amount", "Tutar", "المبلغ"),
    add: t("Write the next line", "Sıradaki satırı yazın", "اكتب السطر التالي"),
    cell: (column, line) => t(`${column}, line ${line}`, `${column}, ${line}. satır`, `${column}، السطر ${line}`),
    how: t(
      "Enter goes to the next line. Alt and an arrow key move a line. Control, Shift and Backspace remove it.",
      "Enter sıradaki satıra geçer. Alt ve ok tuşu satırı taşır. Kontrol, Shift ve geri tuşu satırı siler.",
      "ينتقل Enter إلى السطر التالي. ينقل Alt مع سهم السطر. ويحذفه Control مع Shift وBackspace.",
    ),
    remove: (text) => t(`Remove ${text}`, `Sil: ${text}`, `حذف ${text}`),
    removed: (text) =>
      text
        ? t(`${text} is gone.`, `${text} silindi.`, `حُذف ${text}.`)
        : t("The line is gone.", "Satır silindi.", "حُذف السطر."),
    undo: t("Bring it back", "Geri getir", "استعادة"),
    pasted: (lines, skipped, counts) =>
      t(
        `${lines} ${counts.lines === 1 ? "line" : "lines"} came in.${counts.skipped ? ` ${skipped} ${counts.skipped === 1 ? "cell" : "cells"} could not be read.` : ""}`,
        `${lines} satır geldi.${counts.skipped ? ` ${skipped} hücre okunamadı.` : ""}`,
        `وصل ${lines} سطرًا.${counts.skipped ? ` تعذرت قراءة ${skipped} خلية.` : ""}`,
      ),
    net: t("Without VAT", "KDV hariç", "دون الضريبة"),
    discounts: t("Discounts", "İndirimler", "الخصومات"),
    due: (tax, base) => t(`VAT ${tax} on ${base}`, `${base} için KDV ${tax}`, `ضريبة ${tax} على ${base}`),
    total: t("Total", "Toplam", "الإجمالي"),
    found: (by, count, from, lines) =>
      t(
        `${by} read ${count} more ${lines === 1 ? "line" : "lines"} in ${from}`,
        `${by}, ${from} belgesinde ${count} satır daha okudu`,
        `قرأ ${by} ${count} أسطر أخرى في ${from}`,
      ),
    waits: (sum, lines) =>
      t(
        lines === 1 ? `It adds ${sum} once you have taken it in.` : `They add ${sum} once you have taken them in.`,
        `Siz aldığınızda toplama ${sum} eklenir.`,
        `سيُضاف ${sum} بعد أن تعتمدها.`,
      ),
    take: t("Take it in", "Al", "اعتماد"),
    takeAll: (count, lines) =>
      t(`Take in ${count} ${lines === 1 ? "line" : "lines"}`, `${count} satırı al`, `اعتماد ${count}`),
    leave: t("Leave out", "Dışarıda bırak", "تركها"),
  }
}
export const vat: LineTax[] = [
  { id: "full", name: "23%", rate: 23 },
  { id: "low", name: "6%", rate: 6 },
  { id: "none", name: "0%", rate: 0 },
]
export const billed: LineItem[] = [
  { id: "a", text: "Overhaul of pump P-204", quantity: 14, unit: "h", price: 9200, tax: "full" },
  { id: "b", text: "Bearing 6204-2RS", quantity: 40, unit: "pcs", price: 1240, discount: 10, tax: "full" },
  { id: "c", text: "Safety training on site", quantity: 1, unit: "day", price: 68000, tax: "low" },
]
export const readLines: FoundLines = {
  by: "Ledger",
  from: "work-sheet-1182.pdf",
  lines: [
    { id: "d", text: "Seal kit DN80", quantity: 6, unit: "pcs", price: 4850, tax: "full" },
    { id: "e", text: "Travel, two technicians", quantity: 320, unit: "km", price: 58, tax: "full" },
    {
      id: "f",
      text: "Mobile crane",
      quantity: 1,
      unit: "day",
      price: 118000,
      tax: "full",
      doubt: "The scan is faint here. The price could also be 1,780.00.",
    },
  ],
}

/** Write in the lines as in a spreadsheet, paste a few from one, and look at what the agent has read. */
export function LineItemsExample() {
  const [lines, setLines] = React.useState(billed)
  const [found, setFound] = React.useState<FoundLines>(readLines)
  return (
    <div className="w-full rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <div className="pb-(--space-stack) ps-1.5">
        <h3 className="text-xl font-medium tracking-tight">Invoice 2026-1182</h3>
        <p className="text-sm text-muted-foreground">Porto Naval, due on 28 January</p>
      </div>
      <LineItems
        label="Lines of the invoice"
        value={lines}
        onValueChange={setLines}
        taxes={vat}
        hasDiscounts
        currency="EUR"
        found={found}
        onSettle={(ids) => setFound((now) => ({ ...now, lines: now.lines.filter((line) => !ids.includes(line.id)) }))}
        locale="en-GB"
        labels={lineLabels("en")}
      />
    </div>
  )
}
