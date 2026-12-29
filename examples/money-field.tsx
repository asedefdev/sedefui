"use client"

import * as React from "react"
import { MoneyField } from "@/registry/sedef/ui/money-field"

const labels = { currency: (name: string) => `Currency, ${name}`, empty: "The amount in words stands here" }
const currencies = ["EUR", "TRY", "USD"]

/** Type 15 and then k for 15,000, or paste "12.500,50". */
export function MoneyFieldExample() {
  const [amount, setAmount] = React.useState<number | null>(12400)
  const [currency, setCurrency] = React.useState("EUR")
  const [back, setBack] = React.useState<number | null>(52000)
  return (
    <div className="grid w-full max-w-3xl grid-cols-1 gap-(--space-section) rounded-3xl bg-card p-(--space-inset) shadow-raised md:grid-cols-2">
      <MoneyField
        label="Amount to pay"
        value={amount}
        onValueChange={setAmount}
        currency={currency}
        currencies={currencies}
        onCurrencyChange={setCurrency}
        locale="en"
        labels={labels}
        note={amount && amount > 10000 ? "Above 10,000 Omar Haddad has to say yes too" : undefined}
      />
      <MoneyField
        label="To hold back"
        value={back}
        onValueChange={setBack}
        currency="EUR"
        locale="en"
        labels={labels}
        error={back && back > 48210 ? "The invoice is only €48,210" : undefined}
      />
    </div>
  )
}
