"use client"

import { Field, FieldError, FieldLabel } from "@/registry/sedef/ui/field"
import { MonthGrid, MonthPicker } from "@/registry/sedef/ui/month-picker"

export function MonthPickerStates({ long }: { long: boolean }) {
  const [label, empty, wrong] = long
    ? ["Harcama raporunun kapsadığı dönem", "Raporun kapsayacağı ayları seçin", "Bu dönem henüz kapanmadı."]
    : ["Period", "Pick the months", "This period is still open."]
  const months = {
    locale: long ? "tr-TR" : "en-GB",
    now: "2026-12",
    previousLabel: long ? "Önceki yıl" : "Previous year",
    nextLabel: long ? "Sonraki yıl" : "Next year",
  }
  const quarterLabel = (quarter: number) => (long ? `Ç${quarter}` : `Q${quarter}`)
  return (
    <div className="flex max-w-md flex-col gap-6">
      <Field>
        <FieldLabel>{label}</FieldLabel>
        <MonthPicker {...months} range placeholder={empty!} defaultValue="2026-10/2026-12" />
      </Field>
      <Field>
        <FieldLabel>{label}</FieldLabel>
        <MonthPicker {...months} placeholder={empty!} />
      </Field>
      <Field>
        <FieldLabel>{label}</FieldLabel>
        <MonthPicker {...months} disabled placeholder={empty!} defaultValue="2026-12" />
      </Field>
      <Field invalid>
        <FieldLabel>{label}</FieldLabel>
        <MonthPicker {...months} range placeholder={empty!} defaultValue="2026-11/2027-02" />
        <FieldError match>{wrong}</FieldError>
      </Field>
      <MonthGrid {...months} />
      <MonthGrid {...months} defaultValue="2026-03" min="2026-02" max="2026-10" />
      <MonthGrid {...months} range quarterLabel={quarterLabel} defaultValue="2026-05/2026-11" />
      <MonthGrid {...months} range quarterLabel={quarterLabel} defaultValue="2025-11/2026-03" />
    </div>
  )
}
