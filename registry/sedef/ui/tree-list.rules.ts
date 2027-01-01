import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "tree-list",
  title: "Tree List",
  kind: "component",
  group: "Display",
  version: "0.2.1",
  tier: "free",
  summary:
    "Things inside things, each with the amount of all that is in it. Choosing one narrows the rest of the screen to it.",
  keywords: [
    "tree view",
    "tree table",
    "hierarchy",
    "nested list",
    "folders",
    "organization",
    "drill down",
    "roll-up",
    "breakdown",
  ],
  useWhen: [
    "Things belong to one another, such as cities to countries or accounts to groups.",
    "People ask where an amount comes from, and go down to it step by step.",
  ],
  avoidWhen: [
    { when: "Nothing is inside anything else.", use: "Table." },
    { when: "Each part opens text or a form.", use: "Accordion." },
    {
      when: "There are thousands of rows, or they are loaded one level at a time.",
      use: "Data Table, with a filter for the level.",
    },
    { when: "They are the pages of a site.", use: "Links in a nav." },
  ],
  parts: [
    {
      name: "TreeList",
      description:
        "The whole tree, from items. Give the items in the order to show, such as the largest first. When that order changes, the rows go to their new places.",
    },
  ],
  variants: [
    {
      prop: "items[].alwaysOpen",
      value: "true",
      meaning: "Holds all the others, such as Everywhere. It cannot be folded.",
    },
    {
      prop: "items[].before",
      value: "number",
      meaning: "The amount it is compared with. It stands behind the bar, softer and wider.",
    },
    {
      prop: "onValueChange",
      value: "set",
      meaning: "One can be chosen, and a plate lies on it. Without it, a click on a row folds it.",
    },
  ],
  accessibility: [
    "It is a tree: Tab reaches it once, up and down go through the rows, the arrows at the side open and fold, Home and End go to the ends, and a letter goes to the next name that starts with it.",
    "Names are cut when they are too long, and are shown in full under the pointer. Screen readers always read them in full.",
    "The bars only help to compare. The amount is always there as text.",
  ],
  examples: [
    {
      title: "Revenue by place",
      kind: "good",
      code: `import { TreeList, type TreeListItem } from "@/components/ui/tree-list"

const euro = new Intl.NumberFormat("en", { style: "currency", currency: "EUR", notation: "compact" })

export function RevenueByPlace({ countries, total, place, setPlace }: { countries: TreeListItem[]; total: number; place: string; setPlace: (id: string) => void }) {
  return (
    <TreeList
      label="Places" value={place} onValueChange={setPlace} format={(value) => euro.format(value)} defaultOpen={["tr"]}
      items={[{ id: "all", name: "Everywhere", value: total, alwaysOpen: true, inside: countries }]}
    />
  )
}`,
    },
    {
      title: "Colored by hand",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { TreeList, type TreeListItem } from "@/components/ui/tree-list"

export function RevenueByPlace({ places }: { places: TreeListItem[] }) {
  return <TreeList label="Places" items={places} className="bg-slate-100" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "rolling-number"],
  screen: {
    parts: [
      {
        name: "TreeList",
        children: "none",
        events: ["choose"],
        props: {
          label: { type: "text", required: true, maxLength: 80, description: "Names the list, such as Places." },
          source: {
            type: "source",
            required: true,
            description:
              "The things, what they are inside of, and their amounts. The app decides which ones the user may see.",
          },
          chosen: { type: "text", description: "The id of the one that is chosen. The list opens up to it." },
        },
      },
    ],
  },
  changelog: [
    { version: "0.2.1", notes: "With very large text on a phone, the bars step aside, and the names have their room." },

    { version: "0.2.0", notes: "Numbers roll to their new value, digit by digit." },
    { version: "0.1.0", notes: "First version." },
  ],
})
