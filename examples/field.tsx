"use client"

import * as React from "react"
import { Field, FieldDescription, FieldError, FieldFix, FieldLabel } from "@/registry/sedef/ui/field"
import { Input } from "@/registry/sedef/ui/input"

export function FieldExample() {
  const [email, setEmail] = React.useState("billing.example.com")
  const isWrong = !email.includes("@")
  const meant = email.replace(".", "@")
  return (
    <div className="flex w-full max-w-sm flex-col gap-(--space-section)">
      <Field>
        <FieldLabel>Workspace</FieldLabel>
        <Input defaultValue="Sedef Studio" />
        <FieldDescription>All members see this name.</FieldDescription>
      </Field>
      <Field invalid={isWrong}>
        <FieldLabel>Billing email</FieldLabel>
        <Input value={email} onChange={(event) => setEmail(event.target.value)} />
        <FieldDescription>Invoices arrive on the first of the month.</FieldDescription>
        <FieldError match={isWrong}>
          There is no @ in it.
          {/^\w+\.\w+\.\w+$/.test(email) && <FieldFix onClick={() => setEmail(meant)}>Use {meant}</FieldFix>}
        </FieldError>
      </Field>
    </div>
  )
}
