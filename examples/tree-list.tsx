"use client"

import { useSales } from "./sales-screen"

/** Where the revenue of the last 16 weeks comes from. */
export function TreeListExample() {
  const { places } = useSales()
  return <div className="w-full max-w-md">{places}</div>
}
