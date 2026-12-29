"use client"

import * as React from "react"
import { TrendTable } from "@/registry/sedef/ui/trend-cell"
import { costs, monthNames, short } from "./numbers"

/** Costs by kind. Choose a row, and its line leaves the cell and becomes the large one. */
export function TrendCellExample() {
  const [at, setAt] = React.useState("Freight")
  return (
    <div className="w-full rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <TrendTable
        label="Cost by kind"
        rows={costs}
        steps={monthNames}
        format={short}
        locale="en-GB"
        value={at}
        onValueChange={setAt}
      />
    </div>
  )
}
