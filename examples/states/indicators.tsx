"use client"

import * as React from "react"
import { type Indicator, Indicators } from "@/registry/sedef/ui/indicators"

export function IndicatorsStates({ long }: { long: boolean }) {
  const t = (tr: string, en: string) => (long ? tr : en)
  const [value, setValue] = React.useState("late")
  const number = new Intl.NumberFormat(t("tr", "en"))
  const percent = new Intl.NumberFormat(t("tr", "en"), { style: "percent", maximumFractionDigits: 1 })
  const all: Indicator[] = [
    {
      id: "sent",
      label: t("Gönderilen faturalar", "Sent"),
      value: 12840,
      format: number.format,
      change: { direction: "up", text: t("Geçen yıldan %12 çok", "12% above 2025") },
    },
    {
      id: "late",
      label: t("Günü geçmiş faturalar", "Overdue"),
      value: 0.061,
      format: percent.format,
      alert: t("%5 sınırının üstünde", "Over 5% limit"),
    },
    {
      id: "days",
      label: t("Ortalama ödeme süresi", "Days to pay"),
      value: 32,
      format: number.format,
      change: { direction: "down", text: t("Geçen yıldan 3 gün kısa", "3 days below 2025") },
    },
    {
      id: "open",
      label: t("Açık", "Open"),
      value: 418,
      format: number.format,
      change: { direction: "same", text: t("Geçen yılla aynı", "Same as 2025") },
    },
    { id: "new", label: t("Yeni müşteriler", "New customers"), value: 57, format: number.format },
  ]
  return (
    <div className="flex flex-col gap-10">
      <Indicators label="Four" items={all.slice(0, 4)} value={value} onValueChange={setValue} />
      <Indicators label="Only read" items={all.slice(0, 3)} />
      <Indicators label="Five" items={all} value="new" onValueChange={setValue} className="max-w-2xl" />
    </div>
  )
}
