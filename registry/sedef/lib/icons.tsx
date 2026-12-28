import { box, disc, icon } from "@/registry/sedef/lib/icon"

/**
 * Every icon that a Sedef component draws. To use another set, export the same names from it here.
 * An icon is an svg that takes className, and its lines are as wide as --icon-stroke says.
 */
export const ArrowDownIcon = icon({ line: "M12 5v14M6 13l6 6 6-6" })
export const ArrowUpDownIcon = icon({ line: "M8 9.5l4-4 4 4M8 14.5l4 4 4-4" })
export const ArrowUpIcon = icon({ line: "M12 19V5M6 11l6-6 6 6" })
export const BoldIcon = icon({ line: "M8 5h5a3.5 3.5 0 0 1 0 7H8ZM8 12h6a3.5 3.5 0 0 1 0 7H8Z" })
/** The agent: someone small and awake beside the work. */
export const BotIcon = icon({ back: disc(10, 14, 7), front: disc(17.3, 6.7, 4.2) })
export const CalendarIcon = icon({
  back: box(3.5, 4.5, 17, 16, 4.8),
  front: box(6.7, 8, 10.6, 2.4, 1.2) + box(11.3, 12.7, 6, 5.3, 2.5),
})
export const CheckIcon = icon({ line: "M5 12.7l4.6 4.6L19 7.5" })
export const ChevronDownIcon = icon({ line: "M6 9.5l6 5.5 6-5.5" })
export const ChevronLeftIcon = icon({ line: "M14.5 6L9 12l5.5 6" })
export const ChevronRightIcon = icon({ line: "M9.5 6l5.5 6-5.5 6" })
export const CircleAlertIcon = icon({ back: disc(12, 12, 9), front: disc(12, 16.3, 1.4), line: "M12 7.5v4.7" })
export const CircleCheckIcon = icon({ back: disc(12, 12, 9), line: "M8 12.4l2.8 2.8L16 9.5" })
export const ClockIcon = icon({ back: disc(12, 12, 9), line: "M12 7.3V12l3.2 2" })
export const ColumnsIcon = icon({
  back: box(3.5, 4, 5, 16, 2.3) + box(15.5, 4, 5, 16, 2.3),
  front: box(9.5, 4, 5, 16, 2.3),
})
export const CopyIcon = icon({ back: box(3.5, 3, 12.5, 14.5, 4), front: box(8.5, 7.5, 12, 13.5, 4) })
export const EllipsisIcon = icon({ front: disc(5.5, 12, 1.8) + disc(12, 12, 1.8) + disc(18.5, 12, 1.8) })
export const FileIcon = icon({
  back: box(4.5, 3, 15, 18, 4.5),
  front: box(8, 11.5, 8, 2.2, 1.1) + box(8, 15.3, 5, 2.2, 1.1),
})
export const GripIcon = icon({ front: [6, 12, 18].map((y) => disc(9, y, 1.5) + disc(15, y, 1.5)).join("") })
export const HeadingIcon = icon({ line: "M7 5v14M17 5v14M7 12h10" })
export const ItalicIcon = icon({ line: "M10 5h7M7 19h7M14 5l-4 14" })
export const LaptopIcon = icon({ back: box(4.5, 4.5, 15, 11.5, 3.3), front: box(2.5, 17, 19, 2.8, 1.4) })
export const ListIcon = icon({ line: "M10 6h10M10 12h10M10 18h10M5 6h.01M5 12h.01M5 18h.01" })
export const MinusIcon = icon({ line: "M5.5 12h13" })
export const MoonIcon = icon({ back: disc(12, 12, 9), front: "M12 3a9 9 0 0 1 0 18Z" })
export const PauseIcon = icon({ front: box(6, 5, 4.3, 14, 2) + box(13.7, 5, 4.3, 14, 2) })
export const PhoneIcon = icon({ back: box(6, 2.5, 12, 19, 3.8), front: box(9.8, 16.9, 4.4, 2, 1) })
export const PlayIcon = icon({
  front: "M7 6.5c0-1.5 1.6-2.4 2.9-1.6l8.6 5.3a2.1 2.1 0 0 1 0 3.6l-8.6 5.3C8.6 19.9 7 19 7 17.5Z",
})
export const PlusIcon = icon({ line: "M12 5.5v13M5.5 12h13" })
export const RotateCcwIcon = icon({ line: "M5 5v4.5h4.5M5.3 9.5A7.7 7.7 0 1 1 4.3 13" })
export const SearchIcon = icon({
  back: disc(10.7, 10.7, 7.7),
  line: "M4 10.7a6.7 6.7 0 1 0 13.4 0a6.7 6.7 0 1 0-13.4 0ZM15.8 15.8l4.5 4.5",
})
export const SidebarIcon = icon({ back: box(3.5, 4, 17, 16, 4.8), front: box(6, 6.5, 4, 11, 2) })
export const SunIcon = icon({
  back: disc(12, 12, 5),
  line: "M12 2.8v1.4M12 19.8v1.4M2.8 12h1.4M19.8 12h1.4M5.5 5.5l1 1M17.5 17.5l1 1M5.5 18.5l1-1M17.5 6.5l1-1",
})
export const TableIcon = icon({
  back: box(3.5, 4, 17, 16, 4.5),
  front: box(6.5, 7.6, 11, 2.4, 1.2) + box(6.5, 13.6, 4.4, 2.4, 1.2) + box(13.1, 13.6, 4.4, 2.4, 1.2),
})
export const TriangleAlertIcon = icon({
  back: "M9.2 4.6a3.2 3.2 0 0 1 5.6 0l6 10.8a3.2 3.2 0 0 1-2.8 4.8H6a3.2 3.2 0 0 1-2.8-4.8Z",
  front: disc(12, 16.7, 1.4),
  line: "M12 8.7v3.9",
})
export const UndoIcon = icon({ line: "M8 5L4 9l4 4M4.5 9H14a5 5 0 0 1 0 10h-3" })
export const UploadIcon = icon({ back: box(4, 10, 16, 11, 4.3), line: "M12 14.5V3.8M8 7.5l4-4 4 4" })
export const UserIcon = icon({
  back: "M4 18c0-2.9 3.6-4.7 8-4.7s8 1.8 8 4.7c0 1.7-1.3 3-3 3H7c-1.7 0-3-1.3-3-3Z",
  front: disc(12, 7.5, 4.4),
})
export const XIcon = icon({ line: "M6.5 6.5l11 11M17.5 6.5l-11 11" })
