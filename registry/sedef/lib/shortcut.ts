import * as React from "react"

/** Whether shortcuts are written for a Mac. Known only in the browser. */
export const useIsMac = () =>
  React.useSyncExternalStore(
    () => () => {},
    () => /mac|iphone|ipad/i.test(navigator.platform),
    () => true,
  )
const mac: Record<string, string> = {
  Mod: "⌘",
  Shift: "⇧",
  Alt: "⌥",
  Enter: "↵",
  Escape: "esc",
  ArrowDown: "↓",
  ArrowUp: "↑",
}
const other: Record<string, string> = { ...mac, Mod: "Ctrl", Shift: "Shift", Alt: "Alt", Escape: "Esc", Enter: "Enter" }
/** A key as it is written on the keyboard of this person: "Mod" is ⌘ or Ctrl. */
export const keyName = (key: string, isMac: boolean) => (isMac ? mac : other)[key] ?? key.toUpperCase()
/** What was pressed, written like a shortcut: "Mod+Shift+k". */
export const pressed = (event: React.KeyboardEvent) =>
  [
    (event.metaKey || event.ctrlKey) && "Mod",
    event.altKey && "Alt",
    // A sign such as ? already has it.
    event.shiftKey && (event.key.length > 1 || /\p{L}/u.test(event.key)) && "Shift",
    event.key.length === 1 ? event.key.toLowerCase() : event.key,
  ]
    .filter(Boolean)
    .join("+")
