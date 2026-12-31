import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "statement",
  title: "Statement",
  kind: "component",
  group: "Numbers",
  version: "0.1.1",
  tier: "pro",
  summary:
    "A profit and loss or a balance sheet. Accounts open inward, totals stay where they are, and the difference between two periods is said with its sign and in words.",
  keywords: [
    "income statement",
    "profit and loss",
    "p&l",
    "balance sheet",
    "cash flow statement",
    "financial report",
    "trial balance",
    "chart of accounts",
    "variance",
    "period comparison",
  ],
  useWhen: [
    "Accounts add up to groups and sums, over two to four periods.",
    "Somebody asks what changed, and wants the entries behind a number.",
  ],
  avoidWhen: [
    { when: "It should be explained why one number became another.", use: "Bridge." },
    { when: "The rows have nothing to add up to.", use: "Table or Data Table." },
    { when: "Numbers are written into it.", use: "Grid." },
  ],
  parts: [
    {
      name: "Statement",
      description:
        "Accounts, groups and sums over some periods. Only accounts have values. Groups and sums are worked out, so no total can be wrong. What costs money is below 0. Amounts are whole numbers of the smallest unit of the currency, and are shown without the cents. In a narrow place it shows the period that is asked about and its difference, and the other periods are reached by the words above.",
    },
  ],
  variants: [
    {
      prop: "value",
      value: '{ kind: "line", id: "energy" }',
      meaning:
        "What the plate lies under, a line or a period. Fetch the records behind it and give them back as children. They open under the line, or under the statement for a period.",
    },
    { prop: "defaultOpen", value: '["material"]', meaning: "The lines that are open at first." },
  ],
  accessibility: [
    "It is a list of lines, and an open line holds a list of its accounts. Every amount is read with the name of its period.",
    "Up and down go from line to line. The arrow that points forward opens a line, and the other one folds it.",
    "The button of a line or a period says whether it is pressed.",
    "Better or worse is never said by a color. There are the sign and the words.",
  ],
  examples: [
    {
      title: "Profit and loss with the entries behind a line",
      kind: "good",
      code: `import * as React from "react"
import type { StatementLine } from "@/lib/statement"
import {
  Statement,
  type StatementLabels,
  type StatementPeriod,
  type StatementPlace,
} from "@/components/ui/statement"

interface Props {
  periods: StatementPeriod[]
  lines: StatementLine[]
  labels: StatementLabels
  entries: (place: StatementPlace) => React.ReactNode
}

export function ProfitAndLoss({ periods, lines, labels, entries }: Props) {
  const [compare, setCompare] = React.useState({ period: "december", base: "november" })
  const [value, setValue] = React.useState<StatementPlace>()
  return (
    <Statement
      label="Profit and loss"
      periods={periods}
      lines={lines}
      currency="EUR"
      compare={compare}
      onCompareChange={setCompare}
      value={value}
      onValueChange={setValue}
      locale="en-GB"
      labels={labels}
    >
      {value && entries(value)}
    </Statement>
  )
}`,
    },
    {
      title: "A button made by hand to open the accounts",
      kind: "bad",
      violates: "no-raw-element",
      code: `export function ProfitAndLoss({ open }: { open: () => void }) {
  return <button onClick={open}>Material</button>
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["cn"],
  registryDependencies: ["dropdown-menu", "rolling-number", "theme", "unfold"],
  lib: ["choice", "masks", "money", "plate", "rove", "statement"],
  screen: { unavailable: "It needs every account of the company, which an agent should not have to write out." },
  changelog: [
    { version: "0.1.1", notes: "Compiles with the settings of a new Next.js project, which ask for ES2017." },
    { version: "0.1.0", notes: "First version." },
  ],
})
