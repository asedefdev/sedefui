import { box, disc, icon } from "@/registry/sedef/lib/icon"

export {
  ArrowRightIcon,
  BellIcon,
  EyeIcon,
  EyeOffIcon,
  FolderLockIcon,
  HandoffIcon,
  LaptopIcon,
  LinkIcon,
  ImageIcon,
  MoonIcon,
  ShareIcon,
  StopIcon,
  SunIcon,
} from "@/registry/sedef/lib/icons"

/** Icons for your app, drawn like those of the components. Add your own with icon(): a quiet layer behind, and what matters in front. */
const shoulders = "M4 18c0-2.9 3.6-4.7 8-4.7s8 1.8 8 4.7c0 1.7-1.3 3-3 3H7c-1.7 0-3-1.3-3-3Z"
const ground = box(3.5, 4, 17, 16, 4.8)

export const ArchiveIcon = icon({
  back: "M4.5 9h15v7a4.5 4.5 0 0 1-4.5 4.5H9A4.5 4.5 0 0 1 4.5 16Z",
  front: box(3, 4, 18, 5.5, 2.3) + box(9, 12.3, 6, 2.2, 1.1),
})
export const ArrowLeftIcon = icon({ line: "M19 12H5M11 6l-6 6 6 6" })
export const ArrowUpRightIcon = icon({ line: "M7 17L17 7M8.5 7H17v8.5" })
export const CartIcon = icon({
  back: "M6.3 7.5h13a1.5 1.5 0 0 1 1.5 1.8l-1 4.7a3 3 0 0 1-2.9 2.4H10.2a3 3 0 0 1-2.9-2.4Z",
  front: disc(10.2, 19.7, 1.7) + disc(16.8, 19.7, 1.7),
  line: "M3 4h1.3a1.6 1.6 0 0 1 1.6 1.3l1 5",
})
export const CircleHelpIcon = icon({
  back: disc(12, 12, 9),
  front: disc(12, 16.6, 1.3),
  line: "M9.5 9.7a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .7-1 1.3",
})
export const CircleXIcon = icon({ back: disc(12, 12, 9), line: "M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6" })
export const FileTextIcon = icon({
  back: box(4.5, 3, 15, 18, 4.5),
  front: box(8, 7.7, 8, 2.2, 1.1) + box(8, 11.5, 8, 2.2, 1.1) + box(8, 15.3, 5, 2.2, 1.1),
})
export const HeartIcon = icon({
  back: "M12 20.5c-.5 0-1-.2-1.4-.5C6.3 16.9 3 13.7 3 9.7A5 5 0 0 1 12 6.6a5 5 0 0 1 9 3.1c0 4-3.3 7.2-7.6 10.3-.4.3-.9.5-1.4.5Z",
  front: "M12 16.5c-2.5-1.9-4.8-3.9-4.8-6.3a2.5 2.5 0 0 1 4.8-1.1 2.5 2.5 0 0 1 4.8 1.1c0 2.4-2.3 4.4-4.8 6.3Z",
})
export const HomeIcon = icon({
  back: "M4 11.2a3.2 3.2 0 0 1 1.2-2.5L10 4.8a3.2 3.2 0 0 1 4 0l4.8 3.9a3.2 3.2 0 0 1 1.2 2.5v5.6a3.7 3.7 0 0 1-3.7 3.7H7.7A3.7 3.7 0 0 1 4 16.8Z",
  front: box(9, 12.7, 6, 7.8, 3),
})
export const KeyIcon = icon({
  back: disc(8.3, 15.2, 5.3),
  front: disc(8.3, 15.2, 1.9),
  line: "M12.2 11.3l7.3-7.3M16 7.5l2.8 2.8",
})
export const LayersIcon = icon({ back: box(3.5, 4, 17, 7, 3), front: box(3.5, 13, 17, 7, 3) })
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
export const ShieldIcon = icon({
  back: "M10.8 3.2a3.5 3.5 0 0 1 2.4 0l4.5 1.6A3.5 3.5 0 0 1 20 8.1v3.2c0 4.3-2.7 7.5-6.5 9.3a3.5 3.5 0 0 1-3 0C6.7 18.8 4 15.6 4 11.3V8.1a3.5 3.5 0 0 1 2.3-3.3Z",
  line: "M8.8 12.1l2.3 2.3 4.3-4.6",
})
export const SparklesIcon = icon({
  back: disc(12, 12, 9),
  front: "M12 6.5c.5 3.3 2.2 5 5.5 5.5-3.3.5-5 2.2-5.5 5.5-.5-3.3-2.2-5-5.5-5.5 3.3-.5 5-2.2 5.5-5.5Z",
})
export const TerminalIcon = icon({ back: ground, line: "M7.8 9.3l2.8 2.7-2.8 2.7M13 15h3.5" })
export const TrashIcon = icon({
  back: "M5.5 8h13l-.8 9.6a3.6 3.6 0 0 1-3.6 3.4H9.9a3.6 3.6 0 0 1-3.6-3.4Z",
  line: "M4.5 7h15M10 3.8h4",
})
export const UserPlusIcon = icon({ back: shoulders, front: disc(10.5, 7.5, 4.4), line: "M19 4v5M16.5 6.5h5" })
export const UsersIcon = icon({
  back: `${disc(16.5, 8, 3.3)}M13 19.5h5.5c1.5 0 2.7-1.1 2.7-2.5 0-2.3-2.3-4-5-4Z`,
  front: `${disc(9, 8, 4)}M2.5 17.5c0-2.5 2.9-4.2 6.5-4.2s6.5 1.7 6.5 4.2c0 1.6-1.2 2.8-2.8 2.8H5.3c-1.6 0-2.8-1.2-2.8-2.8Z`,
})
export const WalletIcon = icon({
  back: box(3, 6.5, 18, 13.5, 4),
  front: box(13, 11, 8, 4.6, 2.3),
  line: "M6.5 6.5l7.6-2.7a1.7 1.7 0 0 1 2.3 1.6v1.1",
})
