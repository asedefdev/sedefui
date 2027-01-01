"use client"

import * as React from "react"
import { type Tag, TagList, type TagListLabels } from "@/registry/sedef/ui/tag-list"

const labels: TagListLabels = {
  add: "Add",
  more: (many) => `${many} more`,
  find: "Find or add a label",
  create: (name) => `Add “${name}”`,
  none: "No label is called that",
}
const first: Tag[] = [
  { id: "large", name: "Above €10,000", category: 1, locked: "by a rule" },
  { id: "steel", name: "Steel", category: 2 },
  { id: "eu", name: "EU supplier", category: 3, locked: "by a rule" },
  { id: "damage", name: "Damage", category: 4 },
  { id: "plant", name: "Bilecik plant", category: 5 },
  { id: "q4", name: "Fourth quarter", category: 6 },
  { id: "audit", name: "For the audit", category: 2 },
  { id: "prepaid", name: "Paid in advance", category: 3 },
]

/** The line never gets longer. Press the button to see and change all of them. */
export function TagListExample() {
  const [tags, setTags] = React.useState(first)
  const [given, setGiven] = React.useState<Record<string, string[]>>({
    "Nordwerk Metall": ["large", "steel", "eu", "damage", "plant", "q4"],
    "Loire Emballages": ["eu", "audit"],
    "Hansa Spedition": [],
  })
  return (
    <div className="flex w-full max-w-2xl flex-col gap-1 rounded-3xl bg-card p-(--space-inset) text-sm shadow-raised">
      {Object.entries(given).map(([name, value]) => (
        <div
          key={name}
          className="flex min-h-[calc(var(--row-height)+0.25rem)] items-center gap-4 max-sm:flex-col max-sm:items-stretch max-sm:gap-2 max-sm:py-2"
        >
          <span className="w-36 shrink-0 truncate font-medium">{name}</span>
          <TagList
            className="min-w-0 flex-1 max-sm:w-full max-sm:flex-none"
            label={`Labels of ${name}`}
            tags={tags}
            value={value}
            onValueChange={(next) => setGiven({ ...given, [name]: next })}
            onCreate={(tag) => {
              const id = `new-${tags.length}`
              setTags([...tags, { id, name: tag, category: ((tags.length % 6) + 1) as Tag["category"] }])
              setGiven({ ...given, [name]: [...value, id] })
            }}
            labels={labels}
          />
        </div>
      ))}
    </div>
  )
}
