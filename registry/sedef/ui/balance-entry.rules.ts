import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "balance-entry",
  title: "Balance Entry",
  kind: "component",
  group: "Data",
  version: "0.1.2",
  tier: "pro",
  summary:
    "A journal entry with two sides that have to be the same. The difference hangs between them, and it can only be saved when it is zero.",
  keywords: [
    "journal entry",
    "double entry",
    "debit and credit",
    "bookkeeping",
    "accounting voucher",
    "general ledger",
    "posting",
    "manual entry",
    "balanced transaction",
  ],
  useWhen: [
    "Somebody books an entry by hand, and both sides have to add up to the same.",
    "A line is known from earlier entries and should be proposed, but not written unseen.",
  ],
  avoidWhen: [
    { when: "It is an invoice with quantities and prices.", use: "Line Items." },
    { when: "One amount is divided over several places.", use: "Split Amount." },
    { when: "The amounts are only shown.", use: "Statement or Table." },
    { when: "There are more than some hundred accounts to choose from.", use: "Pass only those that fit the case." },
  ],
  parts: [
    {
      name: "BalanceEntry",
      description:
        "An entry with two sides that have to be the same. An empty line always waits on both of them, and it shows the amount that is missing there. The difference hangs between them and leans to the heavier one. Amounts are whole numbers of the smallest unit of the currency and never below 0, because the side says where they go. Check the entry on the server once more: weigh from lib/entry does the same there.",
    },
  ],
  variants: [
    {
      prop: "suggestion",
      value: '{ account: "tax", side: "debit", reason: "The last six invoices had the same line." }',
      meaning:
        "Proposes an account for whatever is missing at the moment, and says why. The line stands apart and is only written when somebody takes it in.",
    },
    { prop: "disabled", value: "true", meaning: "It can only be read, for example once it is saved." },
  ],
  accessibility: [
    "Every field has a name with its side and its line.",
    "Enter goes from an amount to the next line, up and down go through the amounts, and Escape brings back what was there.",
    "What is still missing is read out when it changes, and it describes the button.",
  ],
  examples: [
    {
      title: "An entry with a proposed line",
      kind: "good",
      code: `import * as React from "react"
import type { Entry } from "@/lib/entry"
import {
  BalanceEntry,
  type BalanceEntryLabels,
  type EntryAccount,
  type EntrySuggestion,
} from "@/components/ui/balance-entry"

interface Props {
  accounts: EntryAccount[]
  start: Entry
  suggestion?: EntrySuggestion
  labels: BalanceEntryLabels
  save: (entry: Entry) => Promise<void>
}

export function InvoiceEntry({ accounts, start, suggestion, labels, save }: Props) {
  const [value, setValue] = React.useState(start)
  return (
    <BalanceEntry
      label="Invoice SW-88120"
      accounts={accounts}
      value={value}
      onValueChange={setValue}
      currency="EUR"
      suggestion={suggestion}
      onSave={() => save(value)}
      locale="en-GB"
      labels={labels}
    />
  )
}`,
    },
    {
      title: "Two inputs made by hand",
      kind: "bad",
      violates: "no-raw-element",
      code: `export function InvoiceEntry() {
  return (
    <div>
      <input aria-label="Debit" />
      <input aria-label="Credit" />
    </div>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["cn"],
  registryDependencies: ["button", "combobox", "rolling-number", "theme", "unfold"],
  lib: ["entry", "masks", "money", "next-id", "plate", "typed-value"],
  screen: { unavailable: "A person books the entry. An agent may propose the line that is missing." },
  changelog: [
    {
      version: "0.1.2",
      notes: "The amount leaves room for the account and the button beside it when text is much larger.",
    },
    { version: "0.1.1", notes: "Compiles with the settings of a new Next.js project, which ask for ES2017." },
    { version: "0.1.0", notes: "First version." },
  ],
})
