"use client"

import * as React from "react"
import { Button } from "@/registry/sedef/ui/button"
import { applySuggestion, SuggestedText, type Suggestion, Suggestions } from "@/registry/sedef/ui/suggestions"
import { labelsOf } from "./writing-labels"
import { peopleOf } from "./writer"
import { faceOf } from "./writer"

const first = `Dear Ms. Marchetti,

we have received your order and it is currently being processed by our team. The oak table will be delivered on Friday between 9 and 17.

Please do not hesitate to contact us should you have any questions.`
const ideas: Suggestion[] = [
  {
    id: "order",
    old: "we have received your order and it is currently being processed by our team.",
    new: "your order is here and we are packing it now.",
    why: "She asked twice this week whether the order had arrived. Say it in the first line, plainly.",
    source: "Her emails of 2 and 4 December",
  },
  {
    id: "time",
    old: "The oak table will be delivered on Friday between 9 and 17.",
    new: "The oak table will be delivered on Friday between 13 and 15.",
    why: "The carrier gives a two-hour window now, so she does not have to wait all day.",
    source: "Carrier, today 08:12",
  },
  {
    id: "end",
    old: "Please do not hesitate to contact us should you have any questions.",
    new: "Any questions? Just reply to this email.",
    why: "It says the same, and how to do it.",
  },
]
const labels = labelsOf("en").suggestions
const writer = peopleOf("en").find((one) => one.isAgent)!

/** A letter before it goes out. Only the words that change are marked. */
export function SuggestionsExample() {
  const [text, setText] = React.useState(first)
  const [open, setOpen] = React.useState(ideas)
  const [value, setValue] = React.useState<string | null>("order")
  const [last, setLast] = React.useState<{ text: string; open: Suggestion[]; id: string }>()
  const answer = (one: Suggestion, isYes: boolean) => {
    const rest = open.filter((other) => other !== one)
    setLast({ text, open, id: one.id })
    if (isYes) setText(applySuggestion(text, one))
    setOpen(rest)
    setValue((rest[open.indexOf(one)] ?? rest[0])?.id ?? null)
  }
  const undo = () => {
    setText(last!.text)
    setOpen(last!.open)
    setValue(last!.id)
    setLast(undefined)
  }
  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-4 text-start">
      <div className="flex w-full flex-col gap-2 rounded-3xl bg-card p-6 shadow-raised">
        <SuggestedText text={text} suggestions={open} value={value} onValueChange={setValue} className="min-h-56" />
        <Button
          size="sm"
          variant="link"
          inert={!last}
          className="self-start px-0 transition inert:opacity-0 motion-reduce:transition-none"
          onClick={undo}
        >
          Undo
        </Button>
      </div>
      <div className="flex h-40 w-full justify-center">
        <Suggestions
          className="self-start"
          suggestions={open}
          value={value}
          onValueChange={setValue}
          onAccept={(one) => answer(one, true)}
          onRefuse={(one) => answer(one, false)}
          face={faceOf(writer)}
          labels={labels}
        />
      </div>
    </div>
  )
}
