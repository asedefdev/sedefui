"use client"

import { useState } from "react"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/registry/sedef/ui/field"
import { ValuesInput } from "@/registry/sedef/ui/values-input"

const isMail = (text: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text)

export function ValuesInputExample() {
  const [people, setPeople] = useState(["ada@example.com", "grace@example.com", "finance@example"])
  const wrong = people.filter((one) => !isMail(one)).length
  return (
    <Field className="max-w-sm" invalid={wrong > 0}>
      <FieldLabel>Who gets it</FieldLabel>
      <ValuesInput
        value={people}
        onValueChange={setPeople}
        separator={/[\s,;]+/}
        inputMode="email"
        placeholder="Add an address"
        isValid={isMail}
        invalidLabel="not complete"
        removeLabel={(one) => `Remove ${one}`}
        editLabel={(one) => `Change ${one}`}
      />
      <FieldError match={wrong > 0}>{wrong} not complete. Tap to fix.</FieldError>
      {wrong === 0 && <FieldDescription>Type, or paste a whole list.</FieldDescription>}
    </Field>
  )
}
