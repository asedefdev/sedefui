import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "context-menu",
  title: "Context Menu",
  kind: "component",
  group: "Overlay",
  version: "0.1.0",
  tier: "free",
  summary: "The actions of what lies under the pointer. Opens with a right click or a long press.",
  keywords: ["right click menu", "right-click", "long press menu", "row menu", "secondary click", "actions menu"],
  useWhen: [
    "People work on many rows, files or cards and know what they want to do with them.",
    "Several rows are chosen and one action is for all of them. about says how many there are.",
  ],
  avoidWhen: [
    {
      when: "It would be the only way to an action.",
      use: "Dropdown Menu on a button, with the context menu beside it as the quick way.",
    },
    { when: "It explains something.", use: "Tooltip or Hover Details." },
  ],
  parts: [
    { name: "ContextMenu", description: "Holds the open state. onOpenChange says when it opens." },
    {
      name: "ContextMenuTrigger",
      description:
        "The area it belongs to. A right click opens the menu there, and so does a long press or Shift with F10.",
    },
    { name: "ContextMenuContent", description: "The menu. Its first line says what it is for, with about and note." },
    { name: "ContextMenuItem", description: 'One action. Pass render={<a href="…" />} for a link.' },
    {
      name: "ContextMenuCheckboxItem",
      description: "Switches one option with checked and onCheckedChange. The menu stays open.",
    },
    {
      name: "ContextMenuRadioGroup",
      description: "Holds one value of a few. Control it with value and onValueChange.",
    },
    { name: "ContextMenuRadioItem", description: "One value of a ContextMenuRadioGroup." },
    { name: "ContextMenuGroup", description: "Groups related items. ContextMenuLabel must be inside one." },
    { name: "ContextMenuLabel", description: "Names a group." },
    { name: "ContextMenuSeparator", description: "Parts two groups." },
    { name: "ContextMenuShortcut", description: "Shows a keyboard shortcut. It does not listen for it." },
    { name: "ContextMenuSub", description: "Holds a submenu. One level is enough." },
    { name: "ContextMenuSubTrigger", description: "Opens the submenu." },
    { name: "ContextMenuSubContent", description: "The submenu." },
  ],
  variants: [],
  accessibility: [
    "Many people never find a right click, and a Mac has no key for it. Offer each action in a visible place too.",
    "Pass about: it names the menu, and says whether the action is for one thing or for all that are chosen.",
    "A right click on something that is not chosen is for that one thing alone. Choose it in onContextMenu of the trigger.",
    "Put a destructive item last, after a separator, and open an AlertDialog from it.",
    "In right-to-left languages, wrap the app in DirectionProvider from @base-ui/react/direction-provider.",
  ],
  examples: [
    {
      title: "The menu of a file",
      kind: "good",
      code: `import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@/components/ui/context-menu"

export function FileRow({ name, size, open, copyLink }: { name: string; size: string; open: () => void; copyLink: () => void }) {
  return (
    <ContextMenu>
      <ContextMenuTrigger>{name}</ContextMenuTrigger>
      <ContextMenuContent about={name} note={size}>
        <ContextMenuItem onClick={open}>Open</ContextMenuItem>
        <ContextMenuItem onClick={copyLink}>Copy link</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  )
}`,
    },
    {
      title: "The visible way to the same actions has no name",
      kind: "bad",
      violates: "icon-button-name",
      code: `import { EllipsisIcon } from "@/lib/icons"
import { Button } from "@/components/ui/button"
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@/components/ui/context-menu"

export function FileRow({ name, open, more }: { name: string; open: () => void; more: () => void }) {
  return (
    <ContextMenu>
      <ContextMenuTrigger>
        {name}
        <Button variant="ghost" size="icon" onClick={more}><EllipsisIcon /></Button>
      </ContextMenuTrigger>
      <ContextMenuContent about={name}><ContextMenuItem onClick={open}>Open</ContextMenuItem></ContextMenuContent>
    </ContextMenu>
  )
}`,
    },
  ],
  checks: ["icon-button-name"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme", "dropdown-menu"],
  screen: { unavailable: "A context menu hides actions. An agent puts the few that matter on the screen." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})
