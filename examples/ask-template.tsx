"use client"

import * as React from "react"
import {
  AskTemplate,
  AskTemplateMaker,
  type AskBlank,
  type AskTemplateLabels,
  type AskTemplateMakerLabels,
} from "@/registry/sedef/ui/ask-template"
import { Button } from "@/registry/sedef/ui/button"
import { Unfold } from "@/registry/sedef/ui/unfold"
import { plural } from "./numbers"

const and = new Intl.ListFormat("en", { type: "conjunction" })
export const labels: AskTemplateLabels = {
  ask: "Ask Ledger",
  missing: (names) => `Still missing: ${and.format(names)}`,
  ready: "Nothing is missing",
}
export const makerLabels: AskTemplateMakerLabels = {
  how: "Press the words that change each time. Pull across several to make one blank of them.",
  count: (count) => (count ? plural(count, "blank") : "No blanks yet"),
  keep: "Keep it as a template",
}
const own =
  "Send Marta Nowak the open invoices of Brightwater Oy, sorted by due date, and leave out everything under 200 euros."
/** What Ledger would call them. */
const names: Record<string, string> = {
  "Marta Nowak": "person",
  Marta: "first name",
  Nowak: "last name",
  "Brightwater Oy": "customer",
  "due date": "order",
  "200": "amount",
  "200 euros": "amount",
}
const first: { sentence: string; blanks: AskBlank[] } = {
  sentence:
    "Compare the prices of {supplier} in {month} with the contract, and list every line that is more than {limit} too high.",
  blanks: [
    { id: "supplier", name: "supplier" },
    { id: "month", name: "month", options: ["October", "November", "December"] },
    { id: "limit", name: "limit", options: ["1%", "2%", "5%"] },
  ],
}

/** Fill in the sentence and ask. Or take a sentence of your own, and press the words that change. */
export function AskTemplateExample() {
  const [template, setTemplate] = React.useState(first)
  const [value, setValue] = React.useState<Record<string, string>>({ limit: "2%" })
  const [asked, setAsked] = React.useState<string>()
  const [isMaking, setIsMaking] = React.useState(false)
  return (
    <div className="w-full max-w-2xl rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <div className="mb-2 flex min-h-(--control-height) flex-wrap items-center justify-between gap-4">
        <p className="font-medium">{isMaking ? "From what you wrote on Monday" : "Every month"}</p>
        <Button variant="ghost" size="sm" onClick={() => setIsMaking(!isMaking)}>
          {isMaking ? "Back" : "Make one of my own"}
        </Button>
      </div>
      {isMaking ? (
        <AskTemplateMaker
          key="maker"
          text={own}
          labels={makerLabels}
          onKeep={(made) => {
            setTemplate({
              ...made,
              blanks: made.blanks.map((one) => ({ ...one, name: names[one.name] ?? `like “${one.name}”` })),
            })
            setValue({})
            setAsked(undefined)
            setIsMaking(false)
          }}
        />
      ) : (
        <AskTemplate
          key="ask"
          {...template}
          value={value}
          onValueChange={setValue}
          labels={labels}
          onAsk={async (text) => {
            await new Promise((resolve) => setTimeout(resolve, 900))
            setAsked(text)
          }}
        />
      )}
      <Unfold>
        {asked && !isMaking && <p className="pt-4 text-sm text-pretty text-muted-foreground">Ledger got: “{asked}”</p>}
      </Unfold>
    </div>
  )
}
