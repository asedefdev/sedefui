import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "aging",
  title: "Aging",
  kind: "component",
  group: "Numbers",
  version: "0.1.1",
  tier: "pro",
  summary:
    "What is owed and for how long. Every age is a section of one bed, every customer lies across it on the same scale, and what is promised is seen apart.",
  keywords: [
    "receivables",
    "accounts receivable",
    "overdue invoices",
    "debtors",
    "aged debt",
    "days past due",
    "collections",
    "payables aging",
    "dunning",
    "open items",
  ],
  useWhen: [
    "Somebody asks who owes what, how late it is, and whom to call first.",
    "It should be seen what gets too old if nobody pays in the next weeks.",
  ],
  avoidWhen: [
    { when: "It is about money that comes and goes over time.", use: "Forecast or Chart." },
    { when: "Every single invoice is needed.", use: "Grid. Open it from a name here." },
    { when: "It is one's own bills, and which of them to pay.", use: "Payment Run." },
  ],
  parts: [
    {
      name: "Aging",
      description:
        "What is owed and for how long. It takes one entry for each open invoice, with the day it was due, and works out the bands itself for the day it is given. Amounts are whole numbers of the smallest unit of the currency. A promise counts until its day is over. After that, the row says that it was not kept.",
    },
  ],
  variants: [
    {
      prop: "value",
      value: '"60"',
      meaning: "The list holds only those with something in this band, the largest first.",
    },
    {
      prop: "day",
      value: '"2027-01-12"',
      meaning: "With a later day everything moves on as if nobody paid. The numbers roll to their new place.",
    },
    {
      prop: "onCustomerOpen",
      value: "(id) => open(id)",
      meaning: "The names can be pressed, for the invoices behind them.",
    },
    {
      prop: "customer",
      value: "the id of one",
      meaning:
        "The row of this customer lies on a darker piece. Set it to the one whose invoices are shown beside the list.",
    },
    {
      prop: "format",
      value: "(amount) => string",
      meaning:
        "Writes every amount, for example with its cents, when other sums on the page have them. Left out, amounts are rounded to whole ones.",
    },
    { prop: "rows", value: "20", meaning: "How many rows are drawn at first and with each press on the button below." },
  ],
  accessibility: [
    "Each band is a button that says whether it is pressed. The sentence above the bed is read out when it changes.",
    "In each row the amounts are read with the name of their band. The bars are pictures of them.",
    "The chosen customer is said to be the current one, and the label is a heading of level 2.",
    "Age is shown by the place and by darkness, never by darkness alone.",
  ],
  examples: [
    {
      title: "Receivables of one company",
      kind: "good",
      code: `import * as React from "react"
import type { AgeBand, OpenItem } from "@/lib/aging"
import { Aging, type AgingCustomer, type AgingLabels } from "@/components/ui/aging"

interface Props {
  customers: AgingCustomer[]
  items: OpenItem[]
  bands: AgeBand[]
  labels: AgingLabels
  open: (id: string) => void
}

export function Receivables({ customers, items, bands, labels, open }: Props) {
  const [band, setBand] = React.useState<string>()
  return (
    <Aging
      label="Owed to us"
      customers={customers}
      items={items}
      bands={bands}
      day="2026-12-29"
      currency="EUR"
      value={band}
      onValueChange={setBand}
      onCustomerOpen={open}
      locale="en-GB"
      labels={labels}
    />
  )
}`,
    },
    {
      title: "A button made by hand to choose a band",
      kind: "bad",
      violates: "no-raw-element",
      code: `export function Receivables({ choose }: { choose: () => void }) {
  return <button onClick={choose}>Over 90 days</button>
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["cn"],
  registryDependencies: ["button", "rolling-number", "theme"],
  lib: ["aging", "masks", "money", "plate", "time"],
  screen: { unavailable: "It needs every open invoice of the company, which an agent should not have to write out." },
  changelog: [
    { version: "0.1.1", notes: "Compiles with the settings of a new Next.js project, which ask for ES2017." },
    { version: "0.1.0", notes: "First version." },
  ],
})
