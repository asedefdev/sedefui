"use client"

import { Difference, type DifferenceLabels } from "@/registry/sedef/ui/difference"
import { type Language, languages, speak } from "./language"

export function differenceLabels(language: Language): DifferenceLabels {
  const t = speak(language)
  const say = (value: number) => value.toLocaleString(languages[language].locale)
  return {
    view: t("View", "Görünüm", "العرض"),
    beside: t("Side by side", "Yan yana", "جنبًا إلى جنب"),
    stacked: t("Stacked", "Alt alta", "تحت بعض"),
    change: (at, count) =>
      t(
        `Change ${say(at)} of ${say(count)}`,
        `${say(count)} değişiklikten ${say(at)}.`,
        `التغيير ${say(at)} من ${say(count)}`,
      ),
    previous: t("The change before", "Önceki değişiklik", "التغيير السابق"),
    next: t("The next change", "Sonraki değişiklik", "التغيير التالي"),
    same: (lines) => t(`${say(lines)} lines are the same`, `${say(lines)} satır aynı`, `${say(lines)} أسطر متطابقة`),
    missing: t("not there yet", "henüz yoktu", "لم يكن موجودًا"),
    gone: t("taken out", "çıkarıldı", "حُذف"),
    more: (count) =>
      t(`Show ${say(count)} more changes`, `${say(count)} değişiklik daha göster`, `عرض ${say(count)} تغييرًا آخر`),
    none: t("Both are the same", "İkisi de aynı", "النصان متطابقان"),
  }
}
export const contract = {
  before: {
    name: "Version 2, 19 October",
    text: `4. Payment
Invoices are paid within 30 days after they arrive.
A discount of 2% is given for payment within 10 days.
5. Delivery
Goods are delivered to the site named in the order.
The supplier says at least 2 days before when they arrive.
Goods are checked at the gate, and what is missing is written down.
Risk passes to the buyer once the goods are unloaded.
6. Damages
For each week of delay, 0.5% of the order is taken off, up to 5% in all.
7. End
Either side may end the contract with a notice of three months.`,
  },
  after: {
    name: "Version 3, 3 November",
    text: `4. Payment
Invoices are paid within 45 days after they arrive and are complete.
5. Delivery
Goods are delivered to the site named in the order.
The supplier says at least 2 days before when they arrive.
Goods are checked at the gate, and what is missing is written down.
Risk passes to the buyer once the goods are unloaded.
6. Damages
For each week of delay, 1% of the order is taken off, up to 8% in all.
7. End
Either side may end the contract with a notice of three months.
It ends by itself on 31 December 2028.`,
  },
}
const labels = differenceLabels("en")

/** The new contract of a supplier. The arrows go from change to change. */
export function DifferenceExample() {
  return (
    <div className="w-full rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <Difference label="What changed in the contract" {...contract} labels={labels} />
    </div>
  )
}
