import { ColumnsIcon, FileIcon } from "@/registry/sedef/lib/icons"
import { SegmentedControl, SegmentedControlItem } from "@/registry/sedef/ui/segmented-control"

export function SegmentedControlStates({ long }: { long: boolean }) {
  const [first, second, third] = long
    ? ["Değerlendirme bekleyenler", "Onaylanmış sözleşmeler", "Işık"]
    : ["Day", "Week", "Month"]
  return (
    <div className="flex flex-col items-start gap-4">
      {["a", "c", undefined].map((value) => (
        <SegmentedControl key={value ?? "none"} aria-label={`Range ${value ?? "none"}`} defaultValue={value}>
          <SegmentedControlItem value="a">{first}</SegmentedControlItem>
          <SegmentedControlItem value="b" disabled>
            {second}
          </SegmentedControlItem>
          <SegmentedControlItem value="c">{third}</SegmentedControlItem>
        </SegmentedControl>
      ))}
      <SegmentedControl aria-label="View" defaultValue="board">
        <SegmentedControlItem value="list" aria-label="List">
          <FileIcon />
        </SegmentedControlItem>
        <SegmentedControlItem value="board" aria-label="Board">
          <ColumnsIcon />
        </SegmentedControlItem>
      </SegmentedControl>
    </div>
  )
}
