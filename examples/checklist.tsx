"use client"

import * as React from "react"
import { type ChecklistAnswer, type ChecklistItem, openItems } from "@/registry/sedef/lib/checklist"
import { wallOf } from "@/registry/sedef/lib/time"
import { Button } from "@/registry/sedef/ui/button"
import { Checklist, type ChecklistEntry, type ChecklistLabels } from "@/registry/sedef/ui/checklist"
import { Field, FieldItem, FieldLabel } from "@/registry/sedef/ui/field"
import { Switch } from "@/registry/sedef/ui/switch"
import { plural } from "./numbers"

const answers: ChecklistAnswer[] = [
  { id: "yes", name: "Yes" },
  { id: "no", name: "No", isBad: true, needs: ["photo", "note"] },
  { id: "none", name: "Not here" },
]
const items: ChecklistItem[] = [
  { id: "floor", section: "At the gate", question: "Is the floor dry and free?" },
  { id: "light", section: "At the gate", question: "Can the whole ramp be seen?", note: "Also the corner at gate 5" },
  { id: "seal", section: "In the trailer", question: "Is the seal whole?", note: "Seal 77 104 926" },
  {
    id: "cold",
    section: "In the trailer",
    question: "How warm is it inside?",
    note: "Between 2 and 8 °C",
    number: { min: 2, max: 8, format: { style: "unit", unit: "celsius", maximumFractionDigits: 1 }, needs: ["note"] },
    todo: "Close the doors again and call Lena Vogt before anything is unloaded.",
  },
  {
    id: "straps",
    section: "In the trailer",
    question: "Are all pallets strapped?",
    note: "33 pallets from Nordwerk Metall",
    todo: "Leave the pallet where it is. It is strapped again before the forklift takes it.",
  },
  { id: "wood", section: "In the trailer", question: "Is the wood free of damp?" },
]
/** A pallet with a torn strap, drawn, because the example has no camera. */
const pallet = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><path fill="#8d8a84" d="M0 0h80v80H0z"/><path fill="#6f6c67" d="M0 58h80v22H0z"/><path fill="#c9b48f" d="M14 18h52v38H14z"/><path fill="#b39d77" d="M40 18h26v38H40z"/><path fill="#8a7450" d="M10 57h60v4H10zM12 61h8v6h-8zM36 61h8v6h-8zM60 61h8v6h-8z"/><path fill="none" stroke="#2b2b2b" stroke-width="2.5" d="M26 18v38M54 18v10c0 6 6 6 9 12M54 56v-8c0-4-4-5-7-6"/></svg>`,
)}`
export const checklistStart: Record<string, ChecklistEntry> = {
  floor: { answer: "yes", by: "Selin", at: "09:38" },
  light: { answer: "yes", by: "Selin", at: "09:39" },
  seal: { answer: "yes", by: "Marek", at: "09:41" },
  straps: {
    answer: "no",
    photos: [{ id: "a", name: "Pallet 14 with a torn strap", src: pallet }],
    at: "09:44",
    isUnsent: true,
  },
}
const labels: ChecklistLabels = {
  open: (count) => (count ? `${plural(count, "question")} still open` : "Everything is answered"),
  unsent: (count) =>
    `${plural(count, "answer")} ${count === 1 ? "is" : "are"} only on this phone, until there is a network`,
  next: "Next open one",
  notSent: "Not sent",
  number: "Write the number",
  photo: "Photo",
  removePhoto: (name) => `Take the picture away: ${name}`,
  note: "What did you see?",
  missing: (needs) =>
    needs.length > 1
      ? "A photo and a note are missing"
      : needs[0] === "photo"
        ? "A photo is missing"
        : "A note is missing",
  clear: "Take the answer back",
}

/** Answer, also with the arrow keys and the space bar. Turn the network on, and what waits on the phone is sent. */
export function ChecklistExample() {
  const [value, setValue] = React.useState(checklistStart)
  const [isOnline, setOnline] = React.useState(false)
  const [isClosed, setClosed] = React.useState(false)
  // What an app would do in the background: send whatever waits as soon as it can.
  React.useEffect(() => {
    if (!isOnline || !Object.values(value).some((entry) => entry.isUnsent)) return
    const timer = setTimeout(
      () =>
        setValue((old) =>
          Object.fromEntries(
            Object.entries(old).map(([id, entry]) => [
              id,
              entry.isUnsent ? { ...entry, isUnsent: undefined, by: "Selin" } : entry,
            ]),
          ),
        ),
      900,
    )
    return () => clearTimeout(timer)
  }, [isOnline, value])
  const change = (id: string, entry: ChecklistEntry) =>
    setValue((old) => ({ ...old, [id]: { ...entry, by: undefined, at: wallOf(Date.now()).slice(11), isUnsent: true } }))
  const open = openItems(items, answers, value).length
  return (
    <div className="flex w-full max-w-3xl flex-col gap-(--space-section) rounded-3xl bg-card p-(--space-inset) text-sm shadow-raised">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <div>
          <h3 className="text-lg leading-tight font-medium tracking-tight">Check at gate 4</h3>
          <p className="text-muted-foreground">Trailer 34 KR 207, before it is unloaded</p>
        </div>
        <Field className="w-auto">
          <FieldItem>
            <Switch checked={isOnline} onCheckedChange={setOnline} />
            <FieldLabel>Network</FieldLabel>
          </FieldItem>
        </Field>
      </div>
      <Checklist
        label="Check at gate 4"
        items={items}
        answers={answers}
        value={value}
        onValueChange={change}
        onPhotos={(id, files) =>
          change(id, {
            ...value[id],
            photos: [
              ...(value[id]?.photos ?? []),
              ...files.map((file) => ({
                id: file.name + file.lastModified,
                name: file.name,
                src: URL.createObjectURL(file),
              })),
            ],
          })
        }
        disabled={isClosed}
        action={
          <Button disabled={open > 0} onClick={() => setClosed(!isClosed)}>
            {isClosed ? "Open again" : "Close the check"}
          </Button>
        }
        locale="en-GB"
        labels={labels}
      />
    </div>
  )
}
