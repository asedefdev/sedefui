import { SegmentedControl, SegmentedControlItem } from "@/registry/sedef/ui/segmented-control"

export function SegmentedControlExample() {
  return (
    <SegmentedControl aria-label="Range" defaultValue="week">
      <SegmentedControlItem value="day">Day</SegmentedControlItem>
      <SegmentedControlItem value="week">Week</SegmentedControlItem>
      <SegmentedControlItem value="month">Month</SegmentedControlItem>
      <SegmentedControlItem value="year">Year</SegmentedControlItem>
    </SegmentedControl>
  )
}
