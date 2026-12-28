"use client"

import { useSales } from "./sales-screen"

/** The weeks of two years. Pull the plate, or open what the agent noticed. */
export function ChartExample() {
  const { chart } = useSales()
  return <div className="w-full rounded-3xl bg-card p-(--space-inset) shadow-raised">{chart}</div>
}
