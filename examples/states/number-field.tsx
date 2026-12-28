"use client"

import { Field, FieldDescription, FieldError, FieldLabel } from "@/registry/sedef/ui/field"
import { NumberField } from "@/registry/sedef/ui/number-field"

export function NumberFieldStates({ long }: { long: boolean }) {
  const [label, unit, less, more, help, wrong] = long
    ? [
        "Ajanın sormadan ödeyebileceği en yüksek tutar",
        "iş günü",
        "Azalt",
        "Artır",
        "Bunun altındaki kalemleri ajan sormadan öder.",
        "Bu tutar aylık bütçenin üstünde.",
      ]
    : ["Limit", "days", "Less", "More", "Below this, nobody asks.", "This is above the budget."]
  const money = { style: "currency", currency: long ? "TRY" : "EUR", maximumFractionDigits: 0 } as const
  const scale = {
    scale: true,
    min: 0,
    max: 400000,
    step: 5000,
    stops: [120000],
    locale: long ? "tr-TR" : "en",
    format: money,
  } as const
  const plain = { locale: long ? "tr-TR" : "en", decreaseLabel: less!, increaseLabel: more! }
  return (
    <div className="flex max-w-md flex-col gap-6">
      {[0, 120000, 235000, 400000].map((value) => (
        <Field key={value}>
          <FieldLabel>{label}</FieldLabel>
          <NumberField {...scale} defaultValue={value} />
        </Field>
      ))}
      <Field>
        <FieldLabel>{label}</FieldLabel>
        <NumberField {...scale} />
      </Field>
      <Field>
        <FieldLabel>{label}</FieldLabel>
        <NumberField {...scale} disabled defaultValue={235000} />
        <FieldDescription>{help}</FieldDescription>
      </Field>
      <Field invalid>
        <FieldLabel>{label}</FieldLabel>
        <NumberField {...scale} defaultValue={390000} />
        <FieldError match>{wrong}</FieldError>
      </Field>
      <Field>
        <FieldLabel>{label}</FieldLabel>
        <NumberField {...plain} unit={unit} min={1} max={30} defaultValue={3} />
      </Field>
      <Field>
        <FieldLabel>{label}</FieldLabel>
        <NumberField {...plain} unit={unit} min={1} max={30} defaultValue={30} />
      </Field>
      <Field>
        <FieldLabel>{label}</FieldLabel>
        <NumberField {...plain} format={money} defaultValue={1250000} />
      </Field>
      <Field>
        <FieldLabel>{label}</FieldLabel>
        <NumberField {...plain} placeholder="0" />
      </Field>
      <Field>
        <FieldLabel>{label}</FieldLabel>
        <NumberField {...plain} unit={unit} disabled defaultValue={12} />
      </Field>
      <Field invalid>
        <FieldLabel>{label}</FieldLabel>
        <NumberField {...plain} unit={unit} defaultValue={45} />
        <FieldError match>{wrong}</FieldError>
      </Field>
    </div>
  )
}
