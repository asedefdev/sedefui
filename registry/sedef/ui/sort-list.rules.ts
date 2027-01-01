import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "sort-list",
  title: "Sort List",
  kind: "component",
  group: "Input",
  version: "0.1.1",
  tier: "free",
  summary: "An order that people make by hand. The places stand still, the rows move, and a line says where it ends.",
  keywords: [
    "sortable list",
    "reorder",
    "drag and drop list",
    "ranking",
    "priority",
    "prioritise",
    "order by hand",
    "rank items",
    "cut off line",
    "queue",
  ],
  useWhen: [
    "The order is a decision: who is paid first, which question comes first, what an agent does next.",
    "Something ends after some of the rows, such as money, time or places. Pass limit and limitText.",
  ],
  avoidWhen: [
    { when: "The order follows from a value, such as a date.", use: "Data Table, and sort by that column." },
    { when: "Rows go from one group to another.", use: "Board." },
    { when: "There are more than about fifty.", use: "Data Table with a number field for the place." },
    { when: "One of them is chosen, and their order is fixed.", use: "Item List." },
  ],
  parts: [
    {
      name: "SortList",
      description:
        "An order that is made by hand. The numbers stand still and the rows move, so everybody sees which place a row gets.",
    },
  ],
  variants: [
    { prop: "limit", value: "3", meaning: "The money is enough for three. The rows behind them turn pale." },
    {
      prop: "limitText",
      value: '"€2,000 is left, and Gulf Bearings has to wait."',
      meaning: "Says what ends there. It always has its line, so nothing moves when it changes.",
    },
    { prop: "disabled", value: "true", meaning: "The order can be read, and the grips are gone." },
    { prop: "empty", value: '"Nobody waits for money."', meaning: "Stands there while the list has nothing in it." },
  ],
  accessibility: [
    "Space lifts a row, the arrow keys, Home and End move it, Space puts it down, and Escape puts it back where it was.",
    "The arrow keys go from row to row while none is lifted, and the list is one stop for Tab.",
    "Every new place is read out. Write the sentences in labels in the language of the person.",
    "On a touch screen a row is pulled by its grip, and a finger scrolls everywhere else.",
    "A pale row is also behind the number in limitText. Never leave the paleness to speak alone.",
  ],
  examples: [
    {
      title: "Who is paid first",
      kind: "good",
      code: `import * as React from "react"
import { SortList, type SortListLabels } from "@/components/ui/sort-list"

const labels: SortListLabels = {
  row: (name, place, of) => \`\${name}, place \${place} of \${of}\`,
  how: "Space lifts it, the arrow keys move it, Escape puts it back.",
  lifted: (name) => \`\${name} is lifted\`,
  moved: (_name, place, of) => \`Place \${place} of \${of}\`,
  placed: (name, place) => \`\${name} stays in place \${place}\`,
  back: (name) => \`\${name} is back where it was\`,
}

export function PaymentOrder({ payments, limit }: { payments: { id: string; name: string; note: string; aside: string }[]; limit: number }) {
  const [items, setItems] = React.useState(payments)
  return (
    <SortList
      label="Who is paid first"
      items={items}
      onOrderChange={(ids) => setItems(ids.map((id) => items.find((one) => one.id === id)!))}
      limit={limit}
      limitText={\`The money is enough for the first \${limit}.\`}
      locale="en-GB"
      labels={labels}
    />
  )
}`,
    },
    {
      title: "A raw button that sorts it",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { SortList, type SortListProps } from "@/components/ui/sort-list"

export function PaymentOrder({ byAmount, ...props }: SortListProps & { byAmount: () => void }) {
  return (
    <div>
      <button onClick={byAmount}>Largest first</button>
      <SortList {...props} />
    </div>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["cn"],
  registryDependencies: ["rolling-number", "theme"],
  lib: ["plate", "reorder"],
  screen: { unavailable: "The order is a decision of a person. An agent may propose one in its answer." },
  changelog: [
    {
      version: "0.1.1",
      notes:
        "With very large text on a phone, the amount stands under the name. Before, only the first letter of the name was left.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})
