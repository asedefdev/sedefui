"use client"

import { Field, FieldDescription, FieldError, FieldLabel } from "@/registry/sedef/ui/field"
import { ValuesInput } from "@/registry/sedef/ui/values-input"

export function ValuesInputStates({ long }: { long: boolean }) {
  const [label, empty, help, wrong] = long
    ? [
        "Dönem sonu raporunu alacak kişilerin adresleri",
        "Adres yazın ya da listeyi yapıştırın",
        "Rapor her ayın son iş günü gider.",
        "Bir adres eksik. Üstüne dokunup düzeltin.",
      ]
    : ["Who gets it", "Add an address", "It goes out once a month.", "1 address is not complete."]
  const people = long
    ? ["satinalma.sozlesmeleri@bolge-mudurlugu.ornek.com.tr", "elif@ornek.com", "finans@ornek", "mert@ornek.com"]
    : ["ada@example.com", "grace@example.com", "finance@example"]
  const words = {
    placeholder: empty,
    removeLabel: (one: string) => `${long ? "Çıkar" : "Remove"}: ${one}`,
    editLabel: (one: string) => `${long ? "Düzelt" : "Change"}: ${one}`,
  }
  return (
    <div className="flex max-w-md flex-col gap-6">
      <Field>
        <FieldLabel>{label}</FieldLabel>
        <ValuesInput {...words} />
      </Field>
      <Field>
        <FieldLabel>{label}</FieldLabel>
        <ValuesInput {...words} defaultValue={people.slice(0, 1)} />
        <FieldDescription>{help}</FieldDescription>
      </Field>
      <Field invalid>
        <FieldLabel>{label}</FieldLabel>
        <ValuesInput
          {...words}
          isValid={(one) => /@.+\./.test(one)}
          invalidLabel={long ? "eksik" : "not complete"}
          defaultValue={people}
        />
        <FieldError match>{wrong}</FieldError>
      </Field>
      <Field>
        <FieldLabel>{label}</FieldLabel>
        <ValuesInput {...words} disabled defaultValue={people.slice(0, 2)} />
      </Field>
      <Field>
        <FieldLabel>{label}</FieldLabel>
        <ValuesInput {...words} disabled />
      </Field>
    </div>
  )
}
