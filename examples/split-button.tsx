"use client"

import * as React from "react"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"
import { SplitButton } from "@/registry/sedef/ui/split-button"
import { toast } from "@/registry/sedef/ui/toast"

const ways = [
  { value: "plain", label: "Approve", note: "It is paid with the next run, on Thursday" },
  { value: "pay", label: "Approve and pay today", note: "€48,210 leaves account 4410 before 16:00" },
  { value: "ask", label: "Approve, then ask Omar", note: "Omar has to say yes too before it is paid" },
]
const exports = [
  { value: "sheet", label: "Export", note: "As a sheet, with what is on the screen" },
  { value: "csv", label: "Export as CSV", note: "For another program" },
  { value: "bank", label: "Export for the bank", note: "Needs the right to pay", disabled: true },
]

/** Choose another way with the arrow. The words change, the width does not, and nothing happens until you press the button. */
export function SplitButtonExample() {
  const [way, setWay] = React.useState("plain")
  const [file, setFile] = React.useState("sheet")
  const [isSaving, setSaving] = React.useState(false)
  const note = ways.find(({ value }) => value === way)!.note
  const approve = () => {
    setSaving(true)
    setTimeout(() => {
      setSaving(false)
      toast.add({ title: "INV-20931 was approved", description: note, type: "success" })
    }, 1100)
  }
  return (
    <div className="flex w-full max-w-md flex-col gap-6 rounded-3xl bg-card p-6 text-sm shadow-raised">
      <div>
        <p className="text-lg font-medium tracking-tight">Nordwerk Metall, €48,210</p>
        <RollingNumber className="text-muted-foreground">{note}</RollingNumber>
      </div>
      <div className="flex flex-wrap items-center gap-(--space-item)">
        <SplitButton
          options={ways}
          value={way}
          onValueChange={setWay}
          onAction={approve}
          pending={isSaving}
          menuLabel="Other ways to approve"
        />
        <SplitButton
          variant="outline"
          options={exports}
          value={file}
          onValueChange={setFile}
          onAction={() => toast.add({ title: "The file is being made" })}
          menuLabel="Other ways to export"
        />
      </div>
    </div>
  )
}
