"use client"

import * as React from "react"
import { type Unit, UnitField, type UnitFieldLabels } from "@/registry/sedef/ui/unit-field"

const labels: UnitFieldLabels = { unit: "Unit", split: (name) => `${name} cannot be split` }
const count = (one: string, more: string) => (written: string, many: number) => `${written} ${many === 1 ? one : more}`
const bearings: Unit[] = [
  { value: "piece", name: "Pieces", size: 1, whole: true, say: count("piece", "pieces") },
  { value: "box", name: "Boxes", size: 24, say: count("box", "boxes") },
  { value: "pallet", name: "Pallets", size: 960, say: count("pallet", "pallets") },
]
const weights: Unit[] = [
  { value: "kg", name: "kg", size: 1, say: (written) => `${written} kg` },
  { value: "t", name: "t", size: 1000, say: (written) => `${written} t` },
]
/** What is on its way in the warehouse, in pieces. */
const inStock = 6240

/** Change the unit, or type 12.3 boxes and leave the field. */
export function UnitFieldExample() {
  const [amount, setAmount] = React.useState<number | null>(2000)
  const [unit, setUnit] = React.useState("piece")
  const [weight, setWeight] = React.useState<number | null>(1250)
  const [scale, setScale] = React.useState("kg")
  return (
    <div className="@container w-full max-w-3xl">
      <div className="grid grid-cols-1 gap-(--space-section) rounded-3xl bg-card p-(--space-inset) shadow-raised @2xl:grid-cols-2">
        <UnitField
          label="Bearings to order"
          value={amount}
          onValueChange={setAmount}
          units={bearings}
          unit={unit}
          onUnitChange={setUnit}
          locale="en"
          labels={labels}
          error={amount && amount > inStock ? "Gulf Bearings has only 260 boxes" : undefined}
        />
        <UnitField
          label="Weight of the delivery"
          value={weight}
          onValueChange={setWeight}
          units={weights}
          unit={scale}
          onUnitChange={setScale}
          locale="en"
          labels={labels}
        />
      </div>
    </div>
  )
}
