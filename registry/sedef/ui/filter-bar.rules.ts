import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "filter-bar",
  title: "Filter Bar",
  kind: "component",
  group: "Data",
  version: "0.2.1",
  tier: "free",
  summary:
    "The filters of a screen in one row, each at a place of its own. One in force lies on a plate and says what it lets through.",
  keywords: ["filters", "facets", "faceted search", "filter chips", "refine", "date range", "query", "toolbar"],
  useWhen: ["Two to eight filters narrow everything below them.", "People should see at any time what is left out."],
  avoidWhen: [
    { when: "People look for one record by its name.", use: "An Input with type search." },
    { when: "There is one filter with up to five short choices.", use: "Segmented Control." },
    { when: "The choice changes how things are shown, not which.", use: "Segmented Control or Tabs." },
  ],
  parts: [
    {
      name: "FilterBar",
      description:
        "The bed. Stands over everything it narrows. Each Filter is a direct child. The button at the end clears them all.",
    },
    {
      name: "Filter",
      description:
        'One filter: its name, what it lets through, and a panel with its choices. Put the time first. On a phone two of them share a row. Give one with a long name a row to itself with className="col-span-2 @md/filters:col-span-1".',
    },
    {
      name: "FilterOption",
      description: "One of several choices that can be let through together. aside says what is behind it now.",
    },
    { name: "FilterChoice", description: "One of which only one can be in force, such as Last 4 weeks." },
  ],
  variants: [
    {
      prop: "active",
      value: "true",
      meaning:
        "The filter is in force. It lies on a plate and can be cleared in place. Nothing moves when that changes.",
    },
    { prop: "FilterOption share", value: "0 to 1", meaning: "Draws how large it is next to the largest one." },
  ],
  accessibility: [
    "Every filter is a button that says its name and its value.",
    "Each clear button needs a clearLabel that names its filter, such as Clear channel.",
    "A field of your own in a Filter needs a label, like any other.",
    "Choices take effect at once. When a search takes long, keep the old results, faded, until the new ones are there.",
  ],
  examples: [
    {
      title: "Time and channel",
      kind: "good",
      code: `import { Filter, FilterBar, FilterChoice, FilterOption } from "@/components/ui/filter-bar"

interface Props {
  isWholeYear: boolean
  setWholeYear: (isWhole: boolean) => void
  channels: { name: string; orders: number }[]
  chosen: string[]
  setChosen: (names: string[]) => void
}

export function SalesFilters({ isWholeYear, setWholeYear, channels, chosen, setChosen }: Props) {
  const clear = () => { setWholeYear(true); setChosen([]) }
  return (
    <FilterBar label="Filters" active={!isWholeYear || chosen.length > 0} onClear={clear} clearLabel="Clear all filters">
      <Filter label="Time" value={isWholeYear ? "Whole year" : "Last 4 weeks"} active={!isWholeYear} onClear={() => setWholeYear(true)} clearLabel="Clear time">
        <FilterChoice selected={isWholeYear} onClick={() => setWholeYear(true)}>Whole year</FilterChoice>
        <FilterChoice selected={!isWholeYear} onClick={() => setWholeYear(false)}>Last 4 weeks</FilterChoice>
      </Filter>
      <Filter label="Channel" value={chosen.join(", ") || "All"} active={chosen.length > 0} onClear={() => setChosen([])} clearLabel="Clear channel">
        {channels.map(({ name, orders }) => (
          <FilterOption key={name} checked={chosen.includes(name)} onCheckedChange={(checked) => setChosen(checked ? [...chosen, name] : chosen.filter((one) => one !== name))} aside={String(orders)}>{name}</FilterOption>
        ))}
      </Filter>
    </FilterBar>
  )
}`,
    },
    {
      title: "A field without a name",
      kind: "bad",
      violates: "field-label",
      code: `import { Filter, FilterBar } from "@/components/ui/filter-bar"
import { Input } from "@/components/ui/input"

export function CustomerFilter({ name, setName }: { name: string; setName: (name: string) => void }) {
  return (
    <FilterBar label="Filters" active={name !== ""} onClear={() => setName("")} clearLabel="Clear all filters">
      <Filter label="Customer" value={name || "All"} active={name !== ""} onClear={() => setName("")} clearLabel="Clear customer">
        <Input value={name} onChange={(event) => setName(event.target.value)} />
      </Filter>
    </FilterBar>
  )
}`,
    },
  ],
  checks: ["field-label"],
  dependencies: ["cn"],
  registryDependencies: ["button", "checkbox", "popover", "theme", "rolling-number"],
  screen: {
    parts: [
      {
        name: "FilterBar",
        children: "none",
        events: ["filter"],
        props: {
          source: {
            type: "source",
            required: true,
            description: "What is filtered. The app knows its filters and their choices.",
          },
          filters: {
            type: "list",
            description: "The filters to show, in order. All of them when left out.",
            of: {
              id: { type: "text", required: true, description: "The id of a filter." },
              values: {
                type: "list",
                description: "The choices in force.",
                of: { value: { type: "text", required: true, description: "The id of a choice." } },
              },
            },
          },
        },
      },
    ],
  },
  changelog: [
    { version: "0.2.1", notes: "With very large text on a phone, each filter has a row to itself." },

    { version: "0.2.0", notes: "Numbers roll to their new value, digit by digit." },
    { version: "0.1.0", notes: "First version." },
  ],
})
