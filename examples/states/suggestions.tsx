"use client"

import { SuggestedText, type Suggestion, Suggestions } from "@/registry/sedef/ui/suggestions"
import { pages } from "../writing"
import { labelsOf } from "../writing-labels"
import { peopleOf } from "../writer"
import { faceOf } from "../writer"

const none = () => {}

export function SuggestionsStates({ long }: { long: boolean }) {
  const language = long ? "tr" : "en"
  const { changes, versions } = pages[language]
  const labels = labelsOf(language)
  const writer = peopleOf(language).find((one) => one.isAgent)!
  const all = changes.map((one, index): Suggestion => ({ ...one, id: String(index) }))
  const text = [versions.at(-1)!.text.split("\n")[1]!, ...all.slice(1).map((one) => one.old)].join("\n\n")
  const card = { suggestions: all, onValueChange: none, onAccept: none, onRefuse: none, labels: labels.suggestions }
  return (
    <div className="grid items-start gap-6 sm:grid-cols-2" lang={long ? "tr" : undefined}>
      <div className="rounded-2xl bg-card p-6 shadow-raised">
        <SuggestedText text={text} suggestions={all} value="0" />
      </div>
      <div className="rounded-2xl bg-card p-6 shadow-raised">
        <SuggestedText text={text} suggestions={all} value="2" />
      </div>
      <Suggestions {...card} value="0" face={faceOf(writer)} />
      <Suggestions {...card} value="2" face={faceOf(writer)} />
      <Suggestions {...card} value={null} face={faceOf(writer, true)} note={labels.looking} />
      <Suggestions {...card} suggestions={all.slice(0, 1)} value="0" face={faceOf(writer)} />
    </div>
  )
}
