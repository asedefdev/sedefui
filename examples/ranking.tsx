"use client"

import * as React from "react"
import { Ranking } from "@/registry/sedef/ui/ranking"
import { SegmentedControl, SegmentedControlItem } from "@/registry/sedef/ui/segmented-control"

const names = ["Search", "Instagram", "A link in an email", "Typed the address", "Maps"]
const counts = { week: [412, 508, 96, 131, 44], year: [21840, 9310, 6120, 7450, 3080] }

export function RankingExample() {
  const [span, setSpan] = React.useState<"week" | "year">("week")
  const items = names
    .map((name, at) => ({ id: name, name, value: counts[span][at]! }))
    .sort((one, other) => other.value - one.value)
  return (
    <div className="flex w-full max-w-sm flex-col gap-(--space-section)">
      <SegmentedControl aria-label="Time" value={span} onValueChange={(next) => setSpan(next as "week" | "year")}>
        <SegmentedControlItem value="week">This week</SegmentedControlItem>
        <SegmentedControlItem value="year">This year</SegmentedControlItem>
      </SegmentedControl>
      <Ranking label="How visitors came" locale="en-GB" empty="No visitors yet" items={items} />
    </div>
  )
}
