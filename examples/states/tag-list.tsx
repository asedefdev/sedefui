"use client"

import * as React from "react"
import { type Tag, TagList } from "@/registry/sedef/ui/tag-list"

export function TagListStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const t = (tr: string, en: string, ar: string) => (arabic ? ar : long ? tr : en)
  const rule = t("kural koydu", "by a rule", "بقاعدة")
  const tags: Tag[] = [
    { id: "1", name: t("10.000 avronun üstünde", "Above €10,000", "أكثر من 10,000"), category: 1, locked: rule },
    { id: "2", name: t("Bilecik fabrikası, ikinci depo", "Steel", "فولاذ"), category: 2 },
    {
      id: "3",
      name: t("Denetim için ayrılmış, imzası eksik olan bütün evraklar", "For the audit", "للتدقيق"),
      category: 4,
    },
    { id: "4", name: t("Dördüncü çeyrek", "Fourth quarter", "الربع الرابع"), category: 6 },
    // As many as a company collects in ten years.
    ...Array.from({ length: 400 }, (_, index) => ({
      id: `n${index}`,
      name: `${t("Proje", "Project", "مشروع")} ${1000 + index}`,
      category: ((index % 6) + 1) as Tag["category"],
    })),
  ]
  const labels = {
    add: t("Ekle", "Add", "أضف"),
    more: (many: number) => t(`${many} tane daha`, `${many} more`, `${many} أخرى`),
    find: t("Etiket arayın ya da ekleyin", "Find or add a label", "ابحث عن وسم"),
    none: t("Bu adda bir etiket yok", "No label is called that", "لا يوجد وسم بهذا الاسم"),
  }
  const [value, setValue] = React.useState(["1", "2", "3", "4", "n1", "n2", "n3"])
  const [few, setFew] = React.useState<string[]>([])
  const label = t("Etiketler", "Labels", "الوسوم")
  return (
    <div className="flex max-w-xl flex-col gap-6">
      <TagList label={label} tags={tags} value={value} onValueChange={setValue} labels={labels} />
      <TagList label={label} tags={tags} value={few} onValueChange={setFew} labels={labels} />
      <TagList className="max-w-48" label={label} tags={tags} value={value} labels={labels} />
      <TagList label={label} tags={tags} value={["4", "n1"]} labels={labels} />
      <TagList label={label} tags={tags} value={value} onValueChange={setValue} labels={labels} disabled />
    </div>
  )
}
