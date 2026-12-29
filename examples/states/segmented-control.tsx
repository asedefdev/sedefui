import { ColumnsIcon, FileIcon } from "@/registry/sedef/lib/icons"
import { SegmentedControl, SegmentedControlItem } from "@/registry/sedef/ui/segmented-control"

export function SegmentedControlStates({ long }: { long: boolean }) {
  const [first, second, third] = long
    ? ["Değerlendirme bekleyenler", "Onaylanmış sözleşmeler", "Işık"]
    : ["Day", "Week", "Month"]
  const days = long
    ? ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"]
    : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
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
      <SegmentedControl aria-label="Day" defaultValue="4">
        {days.map((day, index) => (
          <SegmentedControlItem key={day} value={`${index}`}>
            {day}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
      <SegmentedControl aria-label="Stage" defaultValue="a" wrap>
        <SegmentedControlItem value="a">{first}</SegmentedControlItem>
        <SegmentedControlItem value="b">{second}</SegmentedControlItem>
        <SegmentedControlItem value="c">{third}</SegmentedControlItem>
      </SegmentedControl>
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
