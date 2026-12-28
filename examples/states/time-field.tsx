"use client"

import { sayLength } from "@/registry/sedef/lib/time"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/registry/sedef/ui/field"
import { TimeField } from "@/registry/sedef/ui/time-field"

export function TimeFieldStates({ long }: { long: boolean }) {
  const locale = long ? "tr-TR" : "en-GB"
  const [label, from, to, help, wrong, other, free, clashes] = long
    ? [
        "Muhasebe ile dönem sonu değerlendirme görüşmesi",
        "Başlangıç",
        "Bitiş",
        "Ajan bu saatten önce kimseye yazmaz.",
        "Bu saatte ofis kapalı.",
        "Fiyat listesini güncelleme",
        "Bu saat boş",
        "Dolu",
      ]
    : ["Meeting", "From", "To", "Nobody is written to before.", "The office is closed.", "Price list", "Free", "Busy"]
  const range = { range: true, locale, startLabel: from!, endLabel: to! } as const
  const busy = {
    busy: [
      { start: "10:00", end: "12:00", label: other! },
      { start: "13:30", end: "14:30", label: other! },
    ],
    statusLabel: (minutes: number, clash?: { label: string; range: string }) =>
      clash ? `${clashes}: ${clash.label}, ${clash.range}` : `${free}, ${sayLength(minutes, locale)}`,
  }
  return (
    <div className="flex max-w-md flex-col gap-6">
      <Field>
        <FieldLabel>{label}</FieldLabel>
        <TimeField {...range} {...busy} defaultValue="14:30/15:15" />
      </Field>
      <Field>
        <FieldLabel>{label}</FieldLabel>
        <TimeField {...range} {...busy} defaultValue="11:15/14:00" />
      </Field>
      <Field>
        <FieldLabel>{label}</FieldLabel>
        <TimeField {...range} {...busy} />
      </Field>
      <Field>
        <FieldLabel>{label}</FieldLabel>
        <TimeField {...range} defaultValue="22:00/24:00" />
      </Field>
      <Field>
        <FieldLabel>{label}</FieldLabel>
        <TimeField {...range} disabled defaultValue="09:00/10:30" />
      </Field>
      <Field invalid>
        <FieldLabel>{label}</FieldLabel>
        <TimeField {...range} defaultValue="06:00/07:15" />
        <FieldError match>{wrong}</FieldError>
      </Field>
      <Field>
        <FieldLabel>{label}</FieldLabel>
        <TimeField locale={locale} defaultValue="09:00" />
        <FieldDescription>{help}</FieldDescription>
      </Field>
      <Field>
        <FieldLabel>{label}</FieldLabel>
        <TimeField locale="en-US" defaultValue="13:30" />
      </Field>
      <Field>
        <FieldLabel>{label}</FieldLabel>
        <TimeField locale={locale} />
      </Field>
      <Field>
        <FieldLabel>{label}</FieldLabel>
        <TimeField locale={locale} disabled defaultValue="17:45" />
      </Field>
    </div>
  )
}
