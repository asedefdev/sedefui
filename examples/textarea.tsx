"use client"

import * as React from "react"
import { Field, FieldDescription, FieldLabel } from "@/registry/sedef/ui/field"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"
import { Textarea } from "@/registry/sedef/ui/textarea"

const limit = 200

export function TextareaExample() {
  const [note, setNote] = React.useState("Members can now change their own role.")
  return (
    <Field className="max-w-sm">
      <FieldLabel>Release note</FieldLabel>
      <Textarea value={note} maxLength={limit} onChange={(event) => setNote(event.target.value)} />
      <FieldDescription>
        <RollingNumber>{limit - note.length}</RollingNumber> characters left
      </FieldDescription>
    </Field>
  )
}
