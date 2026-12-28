import { box, disc, icon } from "@/registry/sedef/lib/icon"

export { LaptopIcon, MoonIcon, SunIcon } from "@/registry/sedef/lib/icons"

/** Icons for your app, drawn like those of the components. Add your own with icon(): a quiet layer behind, and what matters in front. */
const shoulders = "M4 18c0-2.9 3.6-4.7 8-4.7s8 1.8 8 4.7c0 1.7-1.3 3-3 3H7c-1.7 0-3-1.3-3-3Z"
const ground = box(3.5, 4, 17, 16, 4.8)

export const ArchiveIcon = icon({
  back: "M4.5 9h15v7a4.5 4.5 0 0 1-4.5 4.5H9A4.5 4.5 0 0 1 4.5 16Z",
  front: box(3, 4, 18, 5.5, 2.3) + box(9, 12.3, 6, 2.2, 1.1),
})
export const ArrowLeftIcon = icon({ line: "M19 12H5M11 6l-6 6 6 6" })
export const ArrowRightIcon = icon({ line: "M5 12h14M13 6l6 6-6 6" })
export const ArrowUpRightIcon = icon({ line: "M7 17L17 7M8.5 7H17v8.5" })
export const BellIcon = icon({
  back: "M12 3a6.5 6.5 0 0 1 6.5 6.5c0 3 .7 4.3 1.5 5.4.8 1.2 0 2.6-1.4 2.6H5.4C4 17.5 3.2 16.1 4 14.9c.8-1.1 1.5-2.4 1.5-5.4A6.5 6.5 0 0 1 12 3Z",
  front: box(8.7, 18.5, 6.6, 2.6, 1.3),
})
export const CircleXIcon = icon({ back: disc(12, 12, 9), line: "M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6" })
export const EyeIcon = icon({
  back: "M2.6 10.5C4.6 7.4 8 5 12 5s7.4 2.4 9.4 5.5a2.8 2.8 0 0 1 0 3C19.4 16.6 16 19 12 19s-7.4-2.4-9.4-5.5a2.8 2.8 0 0 1 0-3Z",
  front: disc(12, 12, 3.4),
})
export const FileTextIcon = icon({
  back: box(4.5, 3, 15, 18, 4.5),
  front: box(8, 7.7, 8, 2.2, 1.1) + box(8, 11.5, 8, 2.2, 1.1) + box(8, 15.3, 5, 2.2, 1.1),
})
export const FolderLockIcon = icon({
  back: "M3 8a3.5 3.5 0 0 1 3.5-3.5h2.3c1.7 0 2.2 2.3 4 2.3h4.7A3.5 3.5 0 0 1 21 10.3V16a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z",
  front: box(8.5, 12.5, 7, 5.2, 1.8),
  line: "M10.3 12.5v-1a1.7 1.7 0 0 1 3.4 0v1",
})
/** To give something to someone else. */
export const HandoffIcon = icon({ back: box(3, 9.5, 11, 11, 3.6), front: box(13, 3.5, 8, 8, 2.8) })
export const HomeIcon = icon({
  back: "M4 11.2a3.2 3.2 0 0 1 1.2-2.5L10 4.8a3.2 3.2 0 0 1 4 0l4.8 3.9a3.2 3.2 0 0 1 1.2 2.5v5.6a3.7 3.7 0 0 1-3.7 3.7H7.7A3.7 3.7 0 0 1 4 16.8Z",
  front: box(9, 12.7, 6, 7.8, 3),
})
export const ImageIcon = icon({
  back: ground,
  front: `${disc(9, 9.2, 1.9)}M6 17.8l4-4.3a1.6 1.6 0 0 1 2.3 0l1 1 1.6-1.7a1.6 1.6 0 0 1 2.3 0l2.3 2.6c-.3 1.5-1.6 2.6-3.2 2.6H7c-.4 0-.7-.1-1-.2Z`,
})
export const LayersIcon = icon({ back: box(3.5, 4, 17, 7, 3), front: box(3.5, 13, 17, 7, 3) })
export const LinkIcon = icon({
  line: "M10 14.2a3.8 3.8 0 0 0 5.4 0l3-3a3.8 3.8 0 0 0-5.4-5.4l-1 1M14 9.8a3.8 3.8 0 0 0-5.4 0l-3 3a3.8 3.8 0 0 0 5.4 5.4l1-1",
})
export const MailIcon = icon({ back: box(3, 5, 18, 14.5, 4.5), line: "M7 9.7l3.3 2.6a2.8 2.8 0 0 0 3.4 0L17 9.7" })
export const MessageWarningIcon = icon({
  back: "M7.5 4h9A4.5 4.5 0 0 1 21 8.5v5a4.5 4.5 0 0 1-4.5 4.5H12l-3.7 2.9c-.7.5-1.6 0-1.6-.8v-2.2A4.5 4.5 0 0 1 3 13.5v-5A4.5 4.5 0 0 1 7.5 4Z",
  front: disc(12, 14.5, 1.3),
  line: "M12 7.7v3.2",
})
export const MessageIcon = icon({
  back: "M7.5 4h9A4.5 4.5 0 0 1 21 8.5v5a4.5 4.5 0 0 1-4.5 4.5H12l-3.7 2.9c-.7.5-1.6 0-1.6-.8v-2.2A4.5 4.5 0 0 1 3 13.5v-5A4.5 4.5 0 0 1 7.5 4Z",
  front: box(7.5, 8, 9, 2.1, 1.05) + box(7.5, 11.8, 5.5, 2.1, 1.05),
})
export const PencilIcon = icon({ back: box(3, 5.5, 14.5, 15, 4.5), line: "M10.5 13.7l8.7-8.7" })
export const SettingsIcon = icon({
  back: box(3, 6, 18, 4, 2) + box(3, 14, 18, 4, 2),
  front: disc(15.5, 8, 3.4) + disc(8.5, 16, 3.4),
})
export const SparklesIcon = icon({
  back: disc(12, 12, 9),
  front: "M12 6.5c.5 3.3 2.2 5 5.5 5.5-3.3.5-5 2.2-5.5 5.5-.5-3.3-2.2-5-5.5-5.5 3.3-.5 5-2.2 5.5-5.5Z",
})
export const TrashIcon = icon({
  back: "M5.5 8h13l-.8 9.6a3.6 3.6 0 0 1-3.6 3.4H9.9a3.6 3.6 0 0 1-3.6-3.4Z",
  line: "M4.5 7h15M10 3.8h4",
})
export const UserPlusIcon = icon({ back: shoulders, front: disc(10.5, 7.5, 4.4), line: "M19 4v5M16.5 6.5h5" })
export const UsersIcon = icon({
  back: `${disc(16.5, 8, 3.3)}M13 19.5h5.5c1.5 0 2.7-1.1 2.7-2.5 0-2.3-2.3-4-5-4Z`,
  front: `${disc(9, 8, 4)}M2.5 17.5c0-2.5 2.9-4.2 6.5-4.2s6.5 1.7 6.5 4.2c0 1.6-1.2 2.8-2.8 2.8H5.3c-1.6 0-2.8-1.2-2.8-2.8Z`,
})
