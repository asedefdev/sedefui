"use client"

import { useSales } from "./sales-screen"

/** The last 16 weeks against the same weeks of the year before. */
export function IndicatorsExample() {
  const { indicators } = useSales()
  return <div className="w-full">{indicators}</div>
}
