"use client"

import * as React from "react"
import { type LevelOption, LevelSelect, type LevelSelectLabels } from "@/registry/sedef/ui/level-select"

/** Number, name and what it is in, as a chart of accounts comes from the ledger. */
const accounts: LevelOption[] = (
  [
    ["1", "Current assets"],
    ["10", "Cash and banks", "1"],
    ["100", "Cash", "10"],
    ["102", "Banks", "10"],
    ["102.01", "Rhein Bank, euro", "102"],
    ["102.02", "Anadolu Bankası, lira", "102"],
    ["102.03", "Loire Crédit, euro", "102", "closed in March"],
    ["12", "Receivables", "1"],
    ["120", "Customers", "12"],
    ["126", "Deposits given", "12"],
    ["15", "Stock", "1"],
    ["150", "Raw material", "15"],
    ["153", "Goods for sale", "15"],
    ["3", "Short-term debts"],
    ["32", "Trade debts", "3"],
    ["320", "Suppliers", "32"],
    ["329", "Other trade debts", "32"],
    ["36", "Taxes to pay", "3"],
    ["360", "VAT", "36"],
    ["361", "Social security", "36"],
    ["7", "Costs"],
    ["73", "Production", "7"],
    ["730.01", "Repair of machines", "73"],
    ["730.02", "Energy", "73"],
    ["730.03", "Small tools", "73"],
    ["76", "Sales and transport", "7"],
    ["760.01", "Freight", "76"],
    ["760.02", "Packaging", "76"],
    ["77", "Administration", "7"],
    ["770.01", "Audit and advice", "77"],
    ["770.02", "Office rent", "77"],
    ["770.03", "Travel", "77"],
  ] as [string, string, string?, string?][]
).map(([id, name, parent, blocked]) => ({ id, name, parent, blocked, note: id }))
const places: LevelOption[] = [
  { id: "tr", name: "Türkiye" },
  { id: "izmir", name: "İzmir works", parent: "tr" },
  { id: "hall-1", name: "Hall 1, casting", parent: "izmir" },
  { id: "hall-4", name: "Hall 4, assembly", parent: "izmir" },
  { id: "gebze", name: "Gebze warehouse", parent: "tr" },
  { id: "de", name: "Germany" },
  { id: "mannheim", name: "Mannheim works", parent: "de" },
  { id: "press", name: "Press shop", parent: "mannheim" },
  { id: "paint", name: "Paint shop", parent: "mannheim" },
  { id: "pt", name: "Portugal" },
  { id: "porto", name: "Porto office", parent: "pt" },
]
const accountLabels: LevelSelectLabels = {
  placeholder: "Choose an account",
  top: "All accounts",
  search: "Name or number",
  inside: (many) => many,
  found: (many) => `${many} found in all levels`,
  none: "No account has this name or number",
  lowest: "Only an account at the lowest level can be booked on",
}
const placeLabels: LevelSelectLabels = {
  ...accountLabels,
  placeholder: "Choose a place",
  top: "All places",
  search: "Name of a place",
  none: "No place has this name",
  whole: (name) => `All of ${name}`,
}

/** Go down level by level, or type "bank". */
export function LevelSelectExample() {
  const [account, setAccount] = React.useState<string | null>("730.01")
  const [place, setPlace] = React.useState<string | null>(null)
  return (
    <div className="@container w-full max-w-3xl">
      <div className="grid grid-cols-1 gap-(--space-section) rounded-3xl bg-card p-(--space-inset) shadow-raised @2xl:grid-cols-2">
        <LevelSelect
          label="Account for invoice INV-2048"
          options={accounts}
          value={account}
          onValueChange={setAccount}
          locale="en"
          labels={accountLabels}
        />
        <LevelSelect
          label="Who carries the cost"
          options={places}
          value={place}
          onValueChange={setPlace}
          locale="en"
          labels={placeLabels}
          help="A whole site, or a part of it"
        />
      </div>
    </div>
  )
}
