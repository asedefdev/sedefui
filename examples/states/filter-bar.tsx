"use client"

import { Filter, FilterBar, FilterChoice, FilterOption } from "@/registry/sedef/ui/filter-bar"

const none = () => {}

export function FilterBarStates({ long }: { long: boolean }) {
  const t = (tr: string, en: string) => (long ? tr : en)
  const filters = [
    [t("Dönem", "Time"), t("1 Eylül – 31 Aralık 2026", "Sep to Dec")],
    [t("Satış kanalı", "Channel"), t("İnternet, Mağaza, İş ortağı", "Online, Store")],
    [t("Ürün", "Product"), ""],
    [t("Müşteri temsilcisi", "Owner"), ""],
    [t("Ülke", "Country"), t("Türkiye", "Türkiye")],
    [t("Durum", "Status"), ""],
  ] as const
  const show = (key: string, count: number, isOn: boolean) => (
    <FilterBar
      key={key}
      label={key}
      active={isOn}
      onClear={none}
      clearLabel={t("Bütün süzgeçleri kaldır", "Clear all filters")}
    >
      {filters.slice(0, count).map(([label, value]) => (
        <Filter
          key={label}
          className={label.length > 10 ? "col-span-2 @md/filters:col-span-1" : undefined}
          label={label}
          value={(isOn && value) || t("Hepsi", "All")}
          active={isOn && value !== ""}
          onClear={none}
          clearLabel={t(`${label}: kaldır`, `Clear ${label}`)}
        >
          <FilterChoice selected>{t("Hepsi", "All")}</FilterChoice>
        </Filter>
      ))}
    </FilterBar>
  )
  return (
    <div className="flex flex-col gap-10">
      {show("In force", 4, true)}
      {show("None in force", 4, false)}
      {show("Three", 3, true)}
      {show("Six", 6, true)}
      <div className="grid gap-10 sm:grid-cols-2">
        <div>
          <FilterOption checked onCheckedChange={none} share={1} aside="8.412">
            {t("İnternet mağazası ve uygulama", "Online")}
          </FilterOption>
          <FilterOption checked={false} onCheckedChange={none} share={0.42} aside="3.533">
            {t("Mağaza", "Store")}
          </FilterOption>
          <FilterOption checked={false} onCheckedChange={none}>
            {t("İş ortağı", "Partner")}
          </FilterOption>
        </div>
        <div>
          <FilterChoice selected={false} aside={t("29 Ara – 27 Ara", "29 Dec to 27 Dec")}>
            {t("Bütün yıl", "Whole year")}
          </FilterChoice>
          <FilterChoice selected aside={t("30 Kas – 27 Ara", "30 Nov to 27 Dec")}>
            {t("Son 4 hafta", "Last 4 weeks")}
          </FilterChoice>
        </div>
      </div>
    </div>
  )
}
