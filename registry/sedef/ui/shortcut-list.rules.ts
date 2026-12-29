import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "shortcut-list",
  title: "Shortcut List",
  kind: "component",
  group: "Display",
  version: "0.1.0",
  tier: "free",
  summary: "Every keyboard shortcut of a screen. Press one, and the list shows what it does.",
  keywords: ["keyboard shortcuts", "hotkeys", "cheat sheet", "kbd", "keyboard keys", "key bindings", "help"],
  useWhen: [
    "A screen has more than a handful of shortcuts, and people work in it every day. Open it with the ? key.",
    "A shortcut stands in a text, a menu or a hint. Use ShortcutKeys.",
  ],
  avoidWhen: [
    { when: "People look for an action and do not care about its keys.", use: "Command." },
    { when: "The shortcuts can be changed here.", use: "A form with an Input for each." },
  ],
  parts: [
    {
      name: "ShortcutList",
      description:
        "Every shortcut of a screen. Press one, and the list shows what it does. It listens only while it has the focus, and runs nothing.",
    },
    {
      name: "ShortcutKeys",
      description: "The keys of a shortcut, written the way they are on the keyboard of this person.",
    },
  ],
  variants: [
    {
      prop: "keys",
      value: '"Mod+Shift+k"',
      meaning: "Mod is ⌘ on a Mac and Ctrl elsewhere. The other names are those of KeyboardEvent.key.",
    },
  ],
  accessibility: [
    "Tab leaves the list, so it can never hold somebody.",
    "What the pressed keys do is said aloud.",
    "List only shortcuts that really work, and give each action a visible way too.",
  ],
  examples: [
    {
      title: "The shortcuts of a screen",
      kind: "good",
      code: `import { ShortcutList } from "@/components/ui/shortcut-list"

const groups = [{ label: "On an invoice", items: [{ keys: "Mod+Enter", label: "Approve" }, { keys: "h", label: "Hand over" }] }]
const labels = {
  start: "Click here and press any keys to find out what they do",
  listening: "Listening. Press any keys",
  free: (keys: string) => \`\${keys} is still free\`,
}

export function Shortcuts() {
  return <ShortcutList label="Shortcuts of this screen" groups={groups} labels={labels} />
}`,
    },
    {
      title: "Keys drawn by hand",
      kind: "bad",
      violates: "no-raw-values",
      code: `export function Shortcuts() {
  return <p>Approve <kbd className="rounded-[3px] bg-[#eeeeee] px-1">⌘ Enter</kbd></p>
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme"],
  lib: ["plate", "shortcut"],
  screen: { unavailable: "Only the app knows which shortcuts it listens for." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})
