"use client"

import * as React from "react"
import { Field, FieldLabel } from "@/registry/sedef/ui/field"
import { Input } from "@/registry/sedef/ui/input"
import { NumberField } from "@/registry/sedef/ui/number-field"
import { type UnsavedChange, UnsavedChanges, type UnsavedChangesLabels } from "@/registry/sedef/ui/unsaved-changes"

const labels: UnsavedChangesLabels = {
  title: "Unsaved changes",
  changes: (count) => (count === 1 ? "1 change is not saved" : `${count} changes are not saved`),
  clashes: (count) => `${count} needs a choice`,
  see: "Show",
  save: "Save",
  discard: "Discard",
  undo: (label) => `Undo ${label}`,
  mine: "Yours",
  other: (name, when) => `${name} changed this ${when}. Which one stays?`,
  leave: (count) => (count === 1 ? "1 change gets lost. Leave?" : `${count} changes get lost. Leave?`),
  stay: "Stay",
  leaveAnyway: "Leave anyway",
}
const before = { contact: "Deniz Arslan", minimum: 500 as number | null }
/** What the stock agent has saved in the meantime. */
const theirs = 600

/** Change a field and take it back. An agent has saved another value in the meantime, so somebody has to choose. */
export function UnsavedChangesExample() {
  const [saved, setSaved] = React.useState(before)
  const [fields, setFields] = React.useState({ ...before, minimum: 750 as number | null })
  const [hasClash, setHasClash] = React.useState(true)
  const [choice, setChoice] = React.useState<"mine" | "other">()
  const [note, setNote] = React.useState<string>()
  const change = (part: Partial<typeof fields>) => {
    setNote(undefined)
    setFields({ ...fields, ...part })
  }
  const changes: UnsavedChange[] = []
  if (fields.contact !== saved.contact)
    changes.push({ id: "contact", label: "Contact", from: saved.contact, to: fields.contact || "–" })
  if (fields.minimum !== saved.minimum)
    changes.push({
      id: "minimum",
      label: "Smallest order",
      from: `${saved.minimum ?? "–"} boxes`,
      to: `${fields.minimum ?? "–"} boxes`,
      ...(hasClash && { choice, other: { name: "Stock agent", value: `${theirs} boxes`, when: "2 min ago" } }),
    })
  const settle = (next: typeof fields, note: string) => {
    setSaved(next)
    setFields(next)
    setHasClash(false)
    setChoice(undefined)
    setNote(note)
  }
  return (
    <div className="flex w-full max-w-2xl flex-col gap-(--space-section) rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <div className="grid gap-(--space-stack) sm:grid-cols-2">
        <Field>
          <FieldLabel>Contact</FieldLabel>
          <Input value={fields.contact} onValueChange={(contact) => change({ contact })} />
        </Field>
        <Field>
          <FieldLabel>Smallest order</FieldLabel>
          <NumberField
            value={fields.minimum}
            onValueChange={(minimum) => change({ minimum })}
            step={50}
            min={0}
            locale="en-GB"
            unit="boxes"
            decreaseLabel="Less"
            increaseLabel="More"
          />
        </Field>
      </div>
      <UnsavedChanges
        changes={changes}
        note={note}
        labels={labels}
        onUndo={(id) => change({ [id]: saved[id as keyof typeof saved] })}
        onChoose={(_, next) => setChoice(next)}
        onSave={() => settle(choice === "other" ? { ...fields, minimum: theirs } : fields, "Saved")}
        onDiscard={() => settle(saved, "Discarded")}
      />
    </div>
  )
}
