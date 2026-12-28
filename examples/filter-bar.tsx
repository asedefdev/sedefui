"use client"

import { useSales } from "./sales-screen"

/** The filters of a sales report. The numbers behind the choices are counted with the other filters in force. */
export function FilterBarExample() {
  const { filters } = useSales()
  return <div className="w-full">{filters}</div>
}
