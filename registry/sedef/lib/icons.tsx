import { box, disc, icon } from "@/registry/sedef/lib/icon"

/**
 * Every icon that a Sedef component draws. To use another set, export the same names from it here.
 * An icon is an svg that takes className, and its lines are as wide as --icon-stroke says.
 */
export const ArrowDownIcon = icon({ line: "M12 5v14M6 13l6 6 6-6" })
export const ArrowRightIcon = icon({ line: "M5 12h14M13 6l6 6-6 6" })
export const ArrowUpDownIcon = icon({ line: "M8 9.5l4-4 4 4M8 14.5l4 4 4-4" })
export const ArrowUpIcon = icon({ line: "M12 19V5M6 11l6-6 6 6" })
export const BellIcon = icon({
  back: "M12 3a6.5 6.5 0 0 1 6.5 6.5c0 3 .7 4.3 1.5 5.4.8 1.2 0 2.6-1.4 2.6H5.4C4 17.5 3.2 16.1 4 14.9c.8-1.1 1.5-2.4 1.5-5.4A6.5 6.5 0 0 1 12 3Z",
  front: box(8.7, 18.5, 6.6, 2.6, 1.3),
})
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
export const EyeIcon = icon({
  back: "M2.6 10.5C4.6 7.4 8 5 12 5s7.4 2.4 9.4 5.5a2.8 2.8 0 0 1 0 3C19.4 16.6 16 19 12 19s-7.4-2.4-9.4-5.5a2.8 2.8 0 0 1 0-3Z",
  front: disc(12, 12, 3.4),
})
/** An eye that is shut. */
export const EyeOffIcon = icon({
  line: "M3 10.5c2.4 3 5.4 4.5 9 4.5s6.6-1.5 9-4.5M12 15v3M6.5 13.7L5 16.3M17.5 13.7l1.5 2.6",
})
export const FileIcon = icon({
  back: box(4.5, 3, 15, 18, 4.5),
  front: box(8, 11.5, 8, 2.2, 1.1) + box(8, 15.3, 5, 2.2, 1.1),
})
export const FolderLockIcon = icon({
  back: "M3 8a3.5 3.5 0 0 1 3.5-3.5h2.3c1.7 0 2.2 2.3 4 2.3h4.7A3.5 3.5 0 0 1 21 10.3V16a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z",
  front: box(8.5, 12.5, 7, 5.2, 1.8),
  line: "M10.3 12.5v-1a1.7 1.7 0 0 1 3.4 0v1",
})
export const GripIcon = icon({ front: [6, 12, 18].map((y) => disc(9, y, 1.5) + disc(15, y, 1.5)).join("") })
/** To give something to someone else. */
export const HandoffIcon = icon({ back: box(3, 9.5, 11, 11, 3.6), front: box(13, 3.5, 8, 8, 2.8) })
export const HeadingIcon = icon({ line: "M7 5v14M17 5v14M7 12h10" })
export const ImageIcon = icon({
  back: box(3.5, 4, 17, 16, 4.8),
  front: `${disc(9, 9.2, 1.9)}M6 17.8l4-4.3a1.6 1.6 0 0 1 2.3 0l1 1 1.6-1.7a1.6 1.6 0 0 1 2.3 0l2.3 2.6c-.3 1.5-1.6 2.6-3.2 2.6H7c-.4 0-.7-.1-1-.2Z`,
})
export const ItalicIcon = icon({ line: "M10 5h7M7 19h7M14 5l-4 14" })
export const LaptopIcon = icon({ back: box(4.5, 4.5, 15, 11.5, 3.3), front: box(2.5, 17, 19, 2.8, 1.4) })
export const LinkIcon = icon({
  line: "M10 14.2a3.8 3.8 0 0 0 5.4 0l3-3a3.8 3.8 0 0 0-5.4-5.4l-1 1M14 9.8a3.8 3.8 0 0 0-5.4 0l-3 3a3.8 3.8 0 0 0 5.4 5.4l1-1",
})
export const ListIcon = icon({ line: "M10 6h10M10 12h10M10 18h10M5 6h.01M5 12h.01M5 18h.01" })
export const MicIcon = icon({
  front: "M8.75 6.75a3.25 3.25 0 0 1 6.5 0v4.5a3.25 3.25 0 0 1-6.5 0Z",
  line: "M5.75 11.25a6.25 6.25 0 0 0 12.5 0M12 17.5v3",
})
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
export const ShareIcon = icon({
  back: disc(6, 12, 3.2),
  front: disc(17.5, 6, 3) + disc(17.5, 18, 3),
  line: "M8.9 10.5l5.9-3.1M8.9 13.5l5.9 3.1",
})
export const SidebarIcon = icon({ back: box(3.5, 4, 17, 16, 4.8), front: box(6, 6.5, 4, 11, 2) })
export const StopIcon = icon({ front: box(5.5, 5.5, 13, 13, 3.5) })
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
/** It drives to the right, so it is turned round where people read from the right. */
export const TruckIcon = icon({
  back: `${box(2.5, 5.5, 11.5, 11.5, 3.2)}M15 9h2.6c.9 0 1.7.4 2.2 1.1l1.4 2c.3.5.5 1 .5 1.6V15a2 2 0 0 1-2 2H15Z`,
  front: disc(7.2, 17.4, 2.5) + disc(17.2, 17.4, 2.5),
})
export const UndoIcon = icon({ line: "M8 5L4 9l4 4M4.5 9H14a5 5 0 0 1 0 10h-3" })
export const UploadIcon = icon({ back: box(4, 10, 16, 11, 4.3), line: "M12 14.5V3.8M8 7.5l4-4 4 4" })
export const UserIcon = icon({
  back: "M4 18c0-2.9 3.6-4.7 8-4.7s8 1.8 8 4.7c0 1.7-1.3 3-3 3H7c-1.7 0-3-1.3-3-3Z",
  front: disc(12, 7.5, 4.4),
})
export const XIcon = icon({ line: "M6.5 6.5l11 11M17.5 6.5l-11 11" })
