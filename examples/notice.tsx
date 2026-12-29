"use client"

import * as React from "react"
import { cn } from "cn"
import { smoothHeight } from "@/registry/sedef/lib/motion"
import { Button } from "@/registry/sedef/ui/button"
import { Field, FieldLabel } from "@/registry/sedef/ui/field"
import { Input } from "@/registry/sedef/ui/input"
import { Notice, type NoticeTone } from "@/registry/sedef/ui/notice"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"
import { SegmentedControl, SegmentedControlItem } from "@/registry/sedef/ui/segmented-control"

export const notices: Record<NoticeTone, { what: string; whom: string; todo: string; action: string }> = {
  news: {
    what: "Two signatures from 1 January",
    whom: "Everyone who asks for more than €250,000",
    todo: "Nothing to do. The path changes by itself.",
    action: "Read the rule",
  },
  care: {
    what: "The bank is slow today",
    whom: "48 payments that leave at 14:00",
    todo: "Send urgent ones before 12:30.",
    action: "Show the 48",
  },
  stop: {
    what: "Payments stopped at 09:12",
    whom: "Every supplier in Germany, 31 invoices",
    todo: "Do not send them again. Omar Haddad calls the bank.",
    action: "Follow it",
  },
}
const parts = [
  { id: "what", name: "What happened", ask: "Say what happened." },
  { id: "whom", name: "Whom it touches", ask: "Say whom it touches, or everybody will ask." },
  { id: "todo", name: "What to do", ask: "Say what to do, even if that is nothing." },
] as const

/** The three parts can be written, and what is missing is said, as the checker says it to an agent. */
export function NoticeExample() {
  const [tone, setTone] = React.useState<NoticeTone>("care")
  const [text, setText] = React.useState(notices.care)
  const [isOpen, setOpen] = React.useState(true)
  const missing = parts.find(({ id }) => !text[id].trim())
  return (
    <div className="flex w-full max-w-5xl flex-col gap-(--space-section)">
      <div ref={smoothHeight} className="-m-3 p-3 sm:-m-6 sm:p-6">
        {isOpen ? (
          <Notice
            tone={tone}
            what={text.what || "…"}
            whom={text.whom || "…"}
            todo={text.todo || "…"}
            action={<Button variant="outline">{text.action}</Button>}
            close={{ label: "Close", onClick: () => setOpen(false) }}
          />
        ) : (
          <div className="flex justify-center py-4">
            <Button variant="ghost" onClick={() => setOpen(true)}>
              Show it again
            </Button>
          </div>
        )}
      </div>
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-(--space-stack) rounded-3xl bg-card p-(--space-inset) text-sm shadow-raised">
        <SegmentedControl
          aria-label="How serious it is"
          value={tone}
          onValueChange={(value) => {
            setTone(value as NoticeTone)
            setText(notices[value as NoticeTone])
            setOpen(true)
          }}
        >
          <SegmentedControlItem value="news">News</SegmentedControlItem>
          <SegmentedControlItem value="care">Take care</SegmentedControlItem>
          <SegmentedControlItem value="stop">Stopped</SegmentedControlItem>
        </SegmentedControl>
        {parts.map(({ id, name }) => (
          <Field key={id} className="grid grid-cols-1 items-center gap-x-3 sm:grid-cols-[9rem_minmax(0,1fr)]">
            <FieldLabel>{name}</FieldLabel>
            <Input value={text[id]} onChange={(event) => setText({ ...text, [id]: event.target.value })} />
          </Field>
        ))}
        <p
          role="status"
          className={cn(
            "transition-colors duration-200 motion-reduce:transition-none",
            missing ? "text-warning" : "text-muted-foreground",
          )}
        >
          <RollingNumber>{missing ? missing.ask : "All three are there. It can go out."}</RollingNumber>
        </p>
      </div>
    </div>
  )
}
