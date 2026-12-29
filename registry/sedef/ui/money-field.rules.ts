import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "money-field",
  title: "Money Field",
  kind: "component",
  group: "Input",
  version: "0.1.1",
  tier: "free",
  summary:
    "An amount and its currency. The amount also stands beneath it in words, so that a zero too many is seen before it is paid.",
  keywords: [
    "currency input",
    "amount input",
    "price input",
    "money input",
    "payment amount",
    "exchange",
    "invoice total",
    "amount in words",
  ],
  useWhen: [
    "Somebody types an amount that will be paid, held back or approved.",
    "Amounts are pasted from mails and sheets, where 12.500,50 and 12,500.50 are the same.",
    "What happens depends on the amount, such as a second person who has to say yes. Say so with note.",
  ],
  avoidWhen: [
    { when: "It is a quantity or a percentage.", use: "Number Field." },
    { when: "People look for a limit by watching what follows from it.", use: "Slider." },
    { when: "Many amounts are typed one under the other.", use: "Data Table with cells that can be edited." },
  ],
  parts: [
    {
      name: "MoneyField",
      description:
        "An amount and its currency. Beneath it stands in words what was typed, so a zero too many is seen before it is paid.",
    },
  ],
  variants: [
    {
      prop: "currencies",
      value: '["EUR", "TRY", "USD"]',
      meaning:
        "With onCurrencyChange, the currency can be changed. The amount stays the number it is. Nothing is converted.",
    },
    {
      prop: "note",
      value: '"Above 10,000 Omar Haddad has to say yes too"',
      meaning: "What follows from this amount. It is no mistake, so it is not red.",
    },
    { prop: "error", value: '"The invoice is only €48,210"', meaning: "This amount cannot be." },
    {
      prop: "negative",
      value: "true",
      meaning:
        "The amount can be below zero, as on a credit note. A minus is typed in front or behind, and (1.250,00) is read right when it is pasted. Without it, a minus stays in the field and marks it as wrong, and the value stays as it was.",
    },
    {
      prop: "words",
      value: "(value, currency) => string",
      meaning:
        "Writes the amount in words. English, Turkish and Arabic are built in, Arabic for the euro, the lira, the dollar, the pound and the currencies of the Gulf, Jordan and Egypt. Everything else gets the number with the name of the currency.",
    },
  ],
  accessibility: [
    "label names it, and labels.currency names the button with the currency.",
    "k makes thousands and m millions of what was typed. Both marks on a numeric keypad mean cents.",
    "The words are read out with the field, so a person who does not see it hears a zero too many.",
  ],
  examples: [
    {
      title: "An amount that needs a second person above a limit",
      kind: "good",
      code: `import * as React from "react"
import { MoneyField } from "@/components/ui/money-field"

const labels = { currency: (name: string) => \`Currency, \${name}\`, empty: "The amount in words stands here" }

export function Pay({ limit, second }: { limit: number; second: string }) {
  const [amount, setAmount] = React.useState<number | null>(null)
  return (
    <MoneyField
      label="Amount to pay"
      value={amount}
      onValueChange={setAmount}
      currency="EUR"
      locale="en"
      labels={labels}
      note={amount && amount > limit ? \`Above \${limit} \${second} has to say yes too\` : undefined}
    />
  )
}`,
    },
    {
      title: "An amount in a plain field without a name",
      kind: "bad",
      violates: "field-label",
      code: `import { Input } from "@/components/ui/input"
import { MoneyField } from "@/components/ui/money-field"

const labels = { currency: (name: string) => \`Currency, \${name}\`, empty: "The amount in words stands here" }

export function Pay() {
  return (
    <form>
      <MoneyField label="Amount to pay" currency="EUR" locale="en" labels={labels} />
      <Input placeholder="Discount" />
    </form>
  )
}`,
    },
  ],
  checks: ["field-label"],
  dependencies: ["@base-ui/react"],
  registryDependencies: ["dropdown-menu", "field", "theme"],
  lib: ["amount", "masks", "shaped-input", "use-field-value"],
  screen: {
    unavailable:
      "It needs labels with functions, and an amount that is paid is typed by a person. For a number that an agent asks for, use Number Field.",
  },
  changelog: [
    {
      version: "0.1.1",
      notes:
        "With negative, an amount can be below zero, typed or pasted, also as (1.250,00) or 1.250,00-. The words are also written in Arabic. A pasted 1.250 of a currency with three digits behind the point, such as the Kuwaiti dinar, is read with the point of the language, and cents of a yen no longer make the amount larger. Without negative, a minus is no longer left out: the field is marked and keeps the value from before. Two numbers in one text, such as 2 x 1,250, are not pasted as one amount, and the point in Fr. 1'250.50 belongs to the word.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})
