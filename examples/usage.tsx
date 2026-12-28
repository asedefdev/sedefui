"use client"

import * as React from "react"
import { SegmentedControl, SegmentedControlItem } from "@/registry/sedef/ui/segmented-control"
import { useAssistant } from "./assistant"

const moments = {
  start: [0, []],
  middle: [42, [22, 11, 6, 2, 0.4]],
  end: [85, [45, 21, 12, 4, 3]],
  over: [100, [52, 26, 14, 5, 3]],
} as const

/** Go through the month. */
export function UsageExample() {
  const [moment, setMoment] = React.useState<keyof typeof moments>("middle")
  const [value, shares] = moments[moment]
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6">
      <div className="w-full rounded-3xl bg-card p-(--space-section) shadow-raised">
        {useAssistant().usage(value, [...shares])}
      </div>
      <SegmentedControl
        aria-label="Time of the month"
        value={moment}
        onValueChange={(next) => setMoment(next as keyof typeof moments)}
      >
        <SegmentedControlItem value="start">1st</SegmentedControlItem>
        <SegmentedControlItem value="middle">14th</SegmentedControlItem>
        <SegmentedControlItem value="end">24th</SegmentedControlItem>
        <SegmentedControlItem value="over">29th</SegmentedControlItem>
      </SegmentedControl>
    </div>
  )
}
