"use client"

import * as React from "react"
import { DataTree, type DataTreeLabels } from "@/registry/sedef/ui/data-tree"
import { type Language, languages, speak } from "./language"

export function dataTreeLabels(language: Language): DataTreeLabels {
  const t = speak(language)
  const say = (value: number) => value.toLocaleString(languages[language].locale)
  const many = (count: number, one: string) => `${say(count)} ${one}${count === 1 ? "" : "s"}`
  return {
    search: t("Find a name or a value", "Ad ya da değer bul", "ابحث عن اسم أو قيمة"),
    found: (at, count) =>
      t(`${say(at)} of ${say(count)}`, `${say(count)} yerden ${say(at)}.`, `${say(at)} من ${say(count)}`),
    notFound: t("Not found", "Bulunamadı", "لا يوجد"),
    before: t("Place before", "Önceki yer", "الموضع السابق"),
    next: t("Next place", "Sonraki yer", "الموضع التالي"),
    items: (count) => t(many(count, "item"), `${say(count)} öğe`, `${say(count)} عناصر`),
    fields: (count) => t(many(count, "field"), `${say(count)} alan`, `${say(count)} حقول`),
    changes: (count) => t(many(count, "change"), `${say(count)} fark`, `${say(count)} تغييرات`),
    onlyChanges: t("Only what changed", "Yalnızca değişenler", "ما تغيّر فقط"),
    isNew: t("New", "Yeni", "جديد"),
    isGone: t("Gone", "Çıktı", "حُذف"),
    pick: t("Press a row to see its path.", "Yolunu görmek için bir satıra basın.", "اضغط على صف لترى مساره."),
    copyPath: t("Copy path", "Yolu kopyala", "نسخ المسار"),
    copyValue: t("Copy value", "Değeri kopyala", "نسخ القيمة"),
    copied: t("Copied", "Kopyalandı", "تم النسخ"),
    refused: (keys) => t(`Press ${keys}`, `${keys} ile kopyalayın`, `اضغط ${keys}`),
  }
}

export const ordered = {
  order: "PO-7731",
  buyer: { name: "Ege Yapı", city: "İzmir", "tax number": "0350419822" },
  delivery: { day: "2027-01-12", gate: "North", truck: true },
  lines: [
    { id: "4410", name: "Floor tiles 60 x 60, matt", count: 480, unit: "m²", price: 22.5 },
    { id: "4412", name: "Skirting, 8 cm", count: 260, unit: "m", price: 4.1 },
    { id: "9002", name: "Joint filler, grey", count: 40, unit: "bag", price: 11 },
  ],
  payment: { days: 30, currency: "EUR", discount: null },
}
export const confirmed = {
  order: "PO-7731",
  buyer: ordered.buyer,
  delivery: { day: "2027-01-19", gate: "North", truck: true },
  lines: [
    ordered.lines[0]!,
    { ...ordered.lines[1]!, price: 4.35 },
    { id: "4490", name: "Transport", count: 1, unit: "trip", price: 380 },
  ],
  payment: ordered.payment,
  notes: ["Two pallets come later", "Joint filler is sold out until February"],
}
const labels = dataTreeLabels("en")

/** What the system of a supplier answered to an order. Turn the switch on to see only what is different from what was ordered. */
export function DataTreeExample() {
  const [path, setPath] = React.useState("lines[1].price")
  return (
    <div className="w-full max-w-3xl rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <DataTree
        label="Answer to order PO-7731"
        data={confirmed}
        before={ordered}
        value={path}
        onValueChange={setPath}
        defaultOpen={["delivery"]}
        labels={labels}
      />
    </div>
  )
}
