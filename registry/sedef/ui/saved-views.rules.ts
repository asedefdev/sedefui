import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "saved-views",
  title: "Saved Views",
  kind: "component",
  group: "Data",
  version: "0.1.0",
  tier: "free",
  summary:
    "The saved views of a list. The one in use says, right below its name, how far it has gone from what is saved.",
  keywords: [
    "saved filters",
    "presets",
    "bookmarked view",
    "custom views",
    "segments",
    "smart lists",
    "table views",
    "saved search",
  ],
  useWhen: [
    "People come back to the same filters, order and columns again and again.",
    "A team shares ways to look at a list, and somebody changes one of them for a moment.",
  ],
  avoidWhen: [
    { when: "The parts of a screen are always the same and nobody saves them.", use: "Tabs." },
    { when: "It only narrows the list, and nothing is kept.", use: "Filter Bar." },
    { when: "The words of a document have older states.", use: "Versions." },
  ],
  parts: [
    {
      name: "SavedViews",
      description:
        "The views, what is different, and the buttons that keep it or go back. Stands over the Filter Bar and the list that it changes. changes names what differs, so the app compares, and an empty list means it is as saved.",
    },
  ],
  variants: [
    {
      prop: "views[].locked",
      value: "true",
      meaning: "The view belongs to others. It can be used and saved as a new one, but not changed.",
    },
    { prop: "views[].note", value: "text", meaning: "Who sees it. It stands there while nothing has changed." },
    { prop: "views", value: "empty", meaning: "Says that there is none, and offers to save the first one." },
  ],
  accessibility: [
    "The views are tabs. The arrow keys go from one to the next and choose it.",
    "What has changed is written below and read out. The amber dot only repeats it.",
    "Put the words of the screen into changes, such as country and order, not the names of your fields.",
    "The buttons keep their place while there is nothing to save, so that nothing moves when there is.",
    "Ask before you save a view that a whole team uses.",
  ],
  examples: [
    {
      title: "Invoices, as three people look at them",
      kind: "good",
      code: `import * as React from "react"
import { SavedViews, type SavedView, type SavedViewsLabels } from "@/components/ui/saved-views"

type Filters = { country: string; order: string }
const names: Record<keyof Filters, string> = { country: "country", order: "order" }
const labels: SavedViewsLabels = {
  views: "Saved views", none: "No view is saved yet",
  changed: (count, names) => \`\${count} \${count === 1 ? "change" : "changes"} from what is saved: \${names}\`,
  save: "Save", saveAs: "Save as new", reset: "Go back",
}

interface Props { views: (SavedView & { filters: Filters })[]; now: Filters; setNow: (filters: Filters) => void; save: (id: string, filters: Filters) => void; add: (filters: Filters) => void }

export function InvoiceViews({ views, now, setNow, save, add }: Props) {
  const [id, setId] = React.useState(views[0]!.id)
  const saved = views.find((one) => one.id === id)!.filters
  const changes = (Object.keys(names) as (keyof Filters)[]).filter((key) => now[key] !== saved[key]).map((key) => names[key])
  return (
    <SavedViews
      views={views} value={id} changes={changes} locale="en-GB" labels={labels}
      onValueChange={(next) => { setId(next); setNow(views.find((one) => one.id === next)!.filters) }}
      onSave={() => save(id, now)} onSaveAs={() => add(now)} onReset={() => setNow(saved)}
    />
  )
}`,
    },
    {
      title: "A button that is not one of ours",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { SavedViews, type SavedViewsProps } from "@/components/ui/saved-views"

export function InvoiceViews(props: SavedViewsProps & { share: () => void }) {
  return (
    <div>
      <SavedViews {...props} />
      <button onClick={props.share}>Share this view</button>
    </div>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["cn"],
  registryDependencies: ["button", "theme"],
  lib: ["in-sight", "plate", "rove"],
  screen: { unavailable: "The views belong to the people who saved them. An agent sets the filters, with Filter Bar." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})
