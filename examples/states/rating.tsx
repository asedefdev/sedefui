"use client"

import { Field, FieldDescription, FieldError, FieldLabel } from "@/registry/sedef/ui/field"
import { Rating, RatingValue } from "@/registry/sedef/ui/rating"

export function RatingStates({ long }: { long: boolean }) {
  const words = long
    ? ["Hiç işime yaramadı", "Biraz yaradı", "İdare eder", "Çok işime yaradı", "Tam olarak aradığım buydu"]
    : ["Not at all", "A little", "Fairly", "Very", "Just what I needed"]
  const [label, empty, help, wrong] = long
    ? [
        "Ajanın geçen dönem hazırladığı rapor işinize yaradı mı?",
        "Bir inci seçin",
        "Yanıtınızı yalnızca ajan görür.",
        "Göndermeden önce bir inci seçin.",
      ]
    : ["Was the last report useful?", "Pick a pearl", "Only the agent sees it.", "Pick a pearl first."]
  return (
    <div className="flex max-w-md flex-col gap-6">
      <Field>
        <FieldLabel>{label}</FieldLabel>
        <Rating words={words} placeholder={empty} />
      </Field>
      {words.map((word, index) => (
        <Rating key={word} aria-label={label} words={words} placeholder={empty} defaultValue={index + 1} />
      ))}
      <Field>
        <FieldLabel>{label}</FieldLabel>
        <Rating words={words} placeholder={empty} defaultValue={3} disabled />
        <FieldDescription>{help}</FieldDescription>
      </Field>
      <Field invalid>
        <FieldLabel>{label}</FieldLabel>
        <Rating words={words} placeholder={empty} />
        <FieldError match>{wrong}</FieldError>
      </Field>
      <Rating aria-label={label} words={words.slice(0, 3)} defaultValue={2} />
      {[0, 1.5, 3.6, 5].map((value) => (
        <RatingValue key={value} value={value} aria-label={`${value} / 5`} />
      ))}
    </div>
  )
}
