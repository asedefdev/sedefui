"use client"

import * as React from "react"
import { Filter, FilterBar, FilterChoice } from "@/registry/sedef/ui/filter-bar"
import { type SavedView, SavedViews, type SavedViewsLabels } from "@/registry/sedef/ui/saved-views"

export const savedViewsLabels: SavedViewsLabels = {
  views: "Saved views",
  changed: (count, names) => `${count} ${count === 1 ? "change" : "changes"} from what is saved: ${names}`,
  none: "No view is saved yet",
  save: "Save",
  saveAs: "Save as new",
  reset: "Go back",
}
const options = {
  country: ["All", "Türkiye", "Germany", "France"],
  state: ["All", "Open", "Approved", "Disputed"],
  order: ["Due", "Amount", "Supplier"],
}
const names = { country: "Country", state: "State", order: "Order" }
type Key = keyof typeof options
type Filters = Record<Key, string>
const keys = Object.keys(options) as Key[]

const start: (SavedView & { filters: Filters })[] = [
  { id: "due", name: "Due this week", note: "Only you", filters: { country: "All", state: "Open", order: "Due" } },
  {
    id: "germany",
    name: "Germany",
    note: "Everyone in Finance",
    filters: { country: "Germany", state: "All", order: "Amount" },
  },
  {
    id: "disputes",
    name: "Disputes",
    note: "Everyone in Finance. Lena Vogt looks after it",
    locked: true,
    filters: { country: "All", state: "Disputed", order: "Amount" },
  },
]

/** Change a filter, and the view says how far it has gone. */
export function SavedViewsExample() {
  const [views, setViews] = React.useState(start)
  const [id, setId] = React.useState("due")
  const [now, setNow] = React.useState(start[0]!.filters)
  const saved = views.find((one) => one.id === id)!.filters
  const changed = keys.filter((key) => now[key] !== saved[key])
  return (
    <div className="flex w-full max-w-4xl flex-col gap-(--space-stack) rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <SavedViews
        views={views}
        value={id}
        onValueChange={(next) => {
          setId(next)
          setNow(views.find((one) => one.id === next)!.filters)
        }}
        changes={changed.map((key) => names[key].toLowerCase())}
        onSave={() => setViews(views.map((one) => (one.id === id ? { ...one, filters: now } : one)))}
        onSaveAs={() => {
          const view = {
            id: `new-${views.length}`,
            name: `My view ${views.length - 2}`,
            note: "Only you",
            filters: now,
          }
          setViews([...views, view])
          setId(view.id)
        }}
        onReset={() => setNow(saved)}
        locale="en-GB"
        labels={savedViewsLabels}
      />
      <FilterBar
        label="Filters"
        clearLabel="Go back to the view"
        active={changed.length > 0}
        onClear={() => setNow(saved)}
      >
        {keys.map((key) => (
          <Filter
            key={key}
            label={names[key]}
            value={now[key]}
            active={now[key] !== options[key][0]}
            clearLabel={`Clear ${names[key].toLowerCase()}`}
            onClear={() => setNow({ ...now, [key]: options[key][0]! })}
          >
            {options[key].map((option) => (
              <FilterChoice
                key={option}
                selected={now[key] === option}
                onClick={() => setNow({ ...now, [key]: option })}
              >
                {option}
              </FilterChoice>
            ))}
          </Filter>
        ))}
      </FilterBar>
    </div>
  )
}
