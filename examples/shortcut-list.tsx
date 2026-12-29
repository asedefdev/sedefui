"use client"

import { ShortcutList } from "@/registry/sedef/ui/shortcut-list"

const groups = [
  {
    label: "Anywhere",
    items: [
      { keys: "Mod+k", label: "Search everything" },
      { keys: "Mod+z", label: "Undo" },
      { keys: "?", label: "Show this list" },
      { keys: "g", label: "Go to a row by its number" },
    ],
  },
  {
    label: "On an invoice",
    items: [
      { keys: "Mod+Enter", label: "Approve" },
      { keys: "Shift+Enter", label: "Approve and open the next" },
      { keys: "h", label: "Hand over to somebody" },
      { keys: "Alt+ArrowDown", label: "Next open invoice" },
    ],
  },
]

/** Click the list and press any keys. It shows what they do, or that they are still free. */
export function ShortcutListExample() {
  return (
    <div className="w-full max-w-3xl rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <ShortcutList
        label="Shortcuts of this screen"
        groups={groups}
        labels={{
          start: "Click here and press any keys to find out what they do",
          listening: "Listening. Press any keys",
          free: (keys) => `${keys} is still free`,
        }}
      />
    </div>
  )
}
