"use client"

import * as React from "react"
import { HandoffIcon } from "@/registry/sedef/lib/more-icons"
import { Button } from "@/registry/sedef/ui/button"
import {
  Handoff,
  HandoffActions,
  HandoffNote,
  HandoffPlace,
  HandoffSentence,
  HandoffTerm,
} from "@/registry/sedef/ui/handoff"

const terms = {
  who: [
    { value: "stock", label: "Stock agent", note: "Counts and product cards" },
    { value: "words", label: "Translation agent", note: "Texts in three languages" },
  ],
  may: [
    { value: "suggest", label: "Only suggest", text: "only suggest changes" },
    { value: "change", label: "Change it", text: "change the list" },
  ],
  ask: [
    { value: "each", label: "Before each change", text: "before each change" },
    { value: "delete", label: "Before it deletes", text: "before it deletes" },
  ],
}
const notes: Record<string, string> = {
  suggest: "Nothing changes until you agree. You can take it back at any time.",
  change: "Changes show at once and can be undone. You can take it back at any time.",
}

/** Change the sentence, then hand over. The agent begins at once, and it can be taken back. */
export function HandoffExample() {
  const [isOpen, setOpen] = React.useState(true)
  const [holder, setHolder] = React.useState<string>()
  const [deal, setDeal] = React.useState({ who: "stock", may: "suggest", ask: "each" })
  const term = (key: keyof typeof terms, label: string) => (
    <HandoffTerm
      label={label}
      options={terms[key]}
      value={deal[key]}
      onValueChange={(value) => setDeal({ ...deal, [key]: value })}
    />
  )
  const close = () => setOpen(false)
  return (
    <div className="flex w-full max-w-md flex-col gap-(--space-section) rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <div className="px-2 pt-2">
        <h3 className="text-lg font-medium">Count the store room</h3>
        <p className="text-sm text-muted-foreground">{holder ? `${holder} is at work` : "You, until Friday"}</p>
      </div>
      <HandoffPlace
        open={isOpen}
        instead={
          <Button
            variant="ghost"
            className="w-full bg-bed"
            onClick={() => (holder ? setHolder(undefined) : setOpen(true))}
          >
            <HandoffIcon />
            {holder ? "Take back" : "Hand over"}
          </Button>
        }
      >
        <Handoff
          variant="bed"
          label="Hand over"
          onCancel={close}
          onHandoff={() => {
            setHolder(terms.who.find(({ value }) => value === deal.who)!.label)
            close()
          }}
        >
          <HandoffSentence>
            {term("who", "Who does it")} does this. It may {term("may", "What it may do")} and asks me{" "}
            {term("ask", "When it asks")}.
          </HandoffSentence>
          <HandoffNote>{notes[deal.may]}</HandoffNote>
          <HandoffActions confirmLabel="Hand over" cancelLabel="Cancel" onCancel={close} />
        </Handoff>
      </HandoffPlace>
    </div>
  )
}
