"use client"

import { Editor, type EditorSuggestion, versionsOf } from "@/registry/sedef/ui/editor"
import { pages } from "../writing"
import { labelsOf } from "../writing-labels"
import { peopleOf } from "../writer"

export function EditorStates({ long }: { long: boolean }) {
  const language = long ? "tr" : "en"
  const page = pages[language]
  const people = peopleOf(language)
  const shared = { people, me: "you", labels: labelsOf(language) }
  const days = versionsOf(page.versions)
  const suggestions = page.changes.map((one, index): EditorSuggestion => ({ ...one, id: String(index), by: "writer" }))
  const box = "flex h-160 min-w-0 flex-col overflow-clip rounded-3xl bg-card shadow-raised"
  return (
    <div className="grid gap-6 lg:grid-cols-2" lang={long ? "tr" : undefined}>
      <div className={box}>
        <Editor {...shared} label="With suggestions" defaultValue={days.at(-1)!.document} suggestions={suggestions} />
      </div>
      <div className={box}>
        <Editor {...shared} label="Another day" defaultValue={days.at(-1)!.document} version={days[3]} />
      </div>
      <div className={box}>
        <Editor
          {...shared}
          label="People only"
          people={people.filter((one) => !one.isAgent)}
          defaultValue={page.asks.map((one) => one.answer).join("\n")}
        />
      </div>
      <div className={box}>
        <Editor {...shared} label="Empty" defaultValue="" />
      </div>
    </div>
  )
}
