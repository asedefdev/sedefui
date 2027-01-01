import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "payment-run",
  title: "Payment Run",
  kind: "component",
  group: "Process",
  version: "0.1.2",
  tier: "pro",
  summary:
    "Which invoices are paid with the cash there is. Every chosen one settles into a bed of cash, in an order that is pulled, and what does not fit says how much is missing.",
  keywords: [
    "accounts payable",
    "pay bills",
    "batch payment",
    "supplier payments",
    "cash planning",
    "early payment discount",
    "late fee",
    "payment proposal",
    "prioritize invoices",
  ],
  useWhen: [
    "There is not enough cash for all invoices, and somebody decides which go first.",
    "Late penalties and early discounts should be seen while choosing.",
  ],
  avoidWhen: [
    { when: "It is about what customers owe.", use: "Aging." },
    { when: "The run is decided and somebody has to agree.", use: "Approval." },
    { when: "There are more than some hundred invoices.", use: "Grid to narrow them down, then this." },
  ],
  parts: [
    {
      name: "PaymentRun",
      description:
        "Which invoices are paid with the cash there is. The cash is a bed, and every chosen invoice settles into it in the order of the list. One that is too large is left out and says how much is missing, and the smaller ones behind it are still tried. It pays nothing itself. payRun from lib/pay-run gives the app the same result, to send what is really in the run.",
    },
  ],
  variants: [
    {
      prop: "invoices",
      value: '[{ id: "p1", supplier: "Lindqvist", amount: 2640000, due: "2027-01-12", discount: 52800 }]',
      meaning:
        "The order is the order of paying. discount is taken off when it is paid now, fee comes on top when it is not. Both are said in words in the row.",
    },
    { prop: "disabled", value: "true", meaning: "It can only be read, for example once it was sent for approval." },
  ],
  accessibility: [
    "The whole row is the label of its checkbox.",
    "The grip is a button. The up and down arrow keys move the invoice, and the new place is read out.",
    "While an invoice is pulled, the cash already shows what comes of it. Escape puts it back.",
    "The bed is a picture. Whether an invoice fits is said in its row.",
  ],
  examples: [
    {
      title: "The run of the week",
      kind: "good",
      code: `import * as React from "react"
import type { Payable } from "@/lib/pay-run"
import { Button } from "@/components/ui/button"
import { PaymentRun, type PaymentRunLabels } from "@/components/ui/payment-run"

interface Props {
  cash: number
  open: Payable[]
  labels: PaymentRunLabels
  send: (ids: string[]) => void
}

export function WeeklyRun({ cash, open, labels, send }: Props) {
  const [invoices, setInvoices] = React.useState(open)
  const [chosen, setChosen] = React.useState<string[]>([])
  return (
    <PaymentRun
      label="Cash on 2 January"
      cash={cash}
      invoices={invoices}
      onInvoicesChange={setInvoices}
      chosen={chosen}
      onChosenChange={setChosen}
      currency="EUR"
      action={<Button onClick={() => send(chosen)}>Send for approval</Button>}
      locale="en-GB"
      labels={labels}
    />
  )
}`,
    },
    {
      title: "Two buttons that both send it",
      kind: "bad",
      violates: "single-primary",
      code: `import { Button } from "@/components/ui/button"

export function WeeklyRun({ send, pay }: { send: () => void; pay: () => void }) {
  return (
    <div>
      <Button onClick={send}>Send for approval</Button>
      <Button onClick={pay}>Pay now</Button>
    </div>
  )
}`,
    },
  ],
  checks: ["single-primary"],
  dependencies: ["cn"],
  registryDependencies: ["checkbox", "rolling-number", "theme", "unfold"],
  lib: ["masks", "money", "pay-run", "plate", "reorder", "time"],
  screen: { unavailable: "What is paid is decided by a person. An agent may propose the order the app begins with." },
  changelog: [
    {
      version: "0.1.2",
      notes:
        "Where there is hardly any room, such as on a phone with much larger text, the amount stands under the supplier.",
    },
    { version: "0.1.1", notes: "Compiles with the settings of a new Next.js project, which ask for ES2017." },
    { version: "0.1.0", notes: "First version." },
  ],
})
