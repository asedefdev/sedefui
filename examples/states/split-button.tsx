"use client"

import * as React from "react"
import { SplitButton, type SplitButtonProps } from "@/registry/sedef/ui/split-button"

export function SplitButtonStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const t = (tr: string, en: string) => (long ? tr : en)
  const options = [
    { value: "a", label: t("Onayla", "Approve"), note: t("Perşembe günkü ödemeye girer", "Paid on Thursday") },
    {
      value: "b",
      label: arabic ? "الموافقة والدفع اليوم" : t("Onayla ve bugün mesai bitmeden öde", "Approve and pay today"),
      note: t("48.210 € 4410 numaralı hesaptan saat 16.00'dan önce çıkar", "It leaves the account before 16:00"),
    },
    { value: "c", label: t("Bankaya gönder", "Send to the bank"), disabled: true },
  ]
  const [value, setValue] = React.useState("b")
  const one = (props: Partial<SplitButtonProps>) => (
    <SplitButton
      options={options}
      value={value}
      onValueChange={setValue}
      onAction={() => {}}
      menuLabel={t("Onaylamanın başka yolları", "Other ways to approve")}
      {...props}
    />
  )
  return (
    <div className="grid items-start justify-items-start gap-8 sm:grid-cols-2">
      {one({})}
      {one({ variant: "outline" })}
      {one({ pending: true })}
      {one({ disabled: true })}
      <div className="w-44">{one({})}</div>
    </div>
  )
}
