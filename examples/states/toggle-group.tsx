"use client"

import { BoldIcon, ItalicIcon, ListIcon } from "@/registry/sedef/lib/icons"
import { ToggleGroup, ToggleGroupItem } from "@/registry/sedef/ui/toggle-group"

export function ToggleGroupStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const t = (tr: string, en: string) => (long ? tr : en)
  const names = arabic
    ? ["اثن", "ثلا", "أرب", "خمي", "جمع"]
    : long
      ? ["Pt", "Sa", "Ça", "Pe", "Cu"]
      : ["Mo", "Tu", "We", "Th", "Fr"]
  const days = names.map((name) => (
    <ToggleGroupItem key={name} value={name}>
      {name}
    </ToggleGroupItem>
  ))
  return (
    <div className="grid max-w-3xl items-start gap-8 text-sm sm:grid-cols-2">
      <ToggleGroup aria-label={t("Hiçbiri", "None")}>{days}</ToggleGroup>
      <ToggleGroup aria-label={t("Hepsi", "All")} defaultValue={names}>
        {days}
      </ToggleGroup>
      <ToggleGroup aria-label={t("Ayrı ayrı", "Apart")} defaultValue={[names[0]!, names[2]!, names[3]!]}>
        {days}
      </ToggleGroup>
      <ToggleGroup aria-label={t("Kapalı", "Locked")} value={[names[0]!, names[3]!]} disabled>
        {days}
      </ToggleGroup>
      <ToggleGroup aria-label={t("Yazı", "Text")} defaultValue={["bold", "italic"]}>
        <ToggleGroupItem value="bold" aria-label={t("Kalın", "Bold")}>
          <BoldIcon />
        </ToggleGroupItem>
        <ToggleGroupItem value="italic" aria-label={t("Eğik", "Italic")}>
          <ItalicIcon />
        </ToggleGroupItem>
        <ToggleGroupItem value="list" aria-label={t("Liste", "List")}>
          <ListIcon />
        </ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup aria-label={t("Kime haber verilsin", "Who is told")} defaultValue={["a", "b"]} className="w-full">
        <ToggleGroupItem value="a">{t("Muhasebe sorumlusu", "Accounts")}</ToggleGroupItem>
        <ToggleGroupItem value="b">{t("Satın alma ekibi", "Purchasing")}</ToggleGroupItem>
        <ToggleGroupItem value="c">{t("Bölge müdürlüğü", "Region")}</ToggleGroupItem>
      </ToggleGroup>
    </div>
  )
}
