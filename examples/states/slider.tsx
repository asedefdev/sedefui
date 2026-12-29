"use client"

import { Slider } from "@/registry/sedef/ui/slider"

const percent = new Intl.NumberFormat("en", { style: "percent" })
const bars = [2, 5, 9, 14, 22, 31, 28, 19, 12, 9, 6, 4, 2, 1]

export function SliderStates({ long }: { long: boolean }) {
  const t = (tr: string, en: string) => (long ? tr : en)
  const money = new Intl.NumberFormat(long ? "tr" : "en", {
    style: "currency",
    currency: long ? "TRY" : "EUR",
    maximumFractionDigits: 0,
  }).format
  return (
    <div className="grid max-w-3xl gap-x-10 gap-y-12 text-sm sm:grid-cols-2">
      <Slider
        aria-label={t("İkinci onay sınırı", "Limit for a second person")}
        defaultValue={long ? 1250000 : 12500}
        max={long ? 5000000 : 50000}
        step={long ? 50000 : 500}
        format={money}
        marks={[
          { value: long ? 500000 : 5000, label: t("Muhasebe sorumlusu", "Clerk") },
          { value: long ? 2000000 : 20000, label: t("Bölge müdürü", "Manager") },
          { value: long ? 4000000 : 40000, label: t("Genel müdür yardımcısı", "Director") },
        ]}
      />
      <Slider
        aria-label={t("Tutar aralığı", "Amount")}
        labels={{ from: t("En az", "From"), to: t("En çok", "To") }}
        defaultValue={[4000, 9500]}
        max={14000}
        step={250}
        format={money}
        bars={bars}
      />
      <Slider aria-label={t("İndirim", "Discount")} defaultValue={0} max={1} step={0.01} format={percent.format} />
      <Slider aria-label={t("Doluluk", "Load")} defaultValue={1} max={1} step={0.01} format={percent.format} />
      <Slider
        aria-label={t("Grubun koyduğu sınır", "Limit of the group")}
        value={30000}
        max={50000}
        step={500}
        format={money}
        disabled
      />
      <Slider
        aria-label={t("Kim onaylar", "Who signs")}
        defaultValue={30}
        marks={[
          { value: 0, label: t("Kimseye sorulmaz", "Nobody asks") },
          { value: 44, label: t("Bölge satış müdürü", "Head of the region") },
          { value: 52, label: t("Mali işler müdürü", "Head of finance") },
          { value: 96, label: t("Yönetim kurulunun tamamı", "The whole board") },
        ]}
      />
      <Slider
        aria-label={t("Kapalı aralık", "Locked range")}
        labels={{ from: t("En az", "From"), to: t("En çok", "To") }}
        value={[20, 60]}
        disabled
      />
      <Slider
        aria-label={t("Hiç kayıt yok", "Nothing there yet")}
        labels={{ from: t("En az", "From"), to: t("En çok", "To") }}
        defaultValue={[0, 100]}
        bars={bars.map(() => 0)}
      />
    </div>
  )
}
