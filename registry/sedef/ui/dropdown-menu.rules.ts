import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "dropdown-menu",
  title: "Dropdown Menu",
  kind: "component",
  group: "Overlay",
  version: "0.1.0",
  tier: "free",
  summary: "A list of actions that opens from a button.",
  keywords: ["menu", "actions menu", "context menu", "overflow menu", "more button", "kebab", "three dots"],
  useWhen: [
    "A row or a page has several actions and only one or two deserve a button.",
    "The user switches a few view options on or off.",
  ],
  avoidWhen: [
    { when: "The user picks a value for a form.", use: "Select or Combobox." },
    { when: "There are one or two actions and room for them.", use: "Button." },
    { when: "It needs text fields.", use: "Popover." },
  ],
  parts: [
    { name: "DropdownMenu", description: "Holds the open state. Control it with open and onOpenChange." },
    {
      name: "DropdownMenuTrigger",
      description: "Opens the menu. Pass render={<Button />}, with an aria-label when it only shows an icon.",
    },
    { name: "DropdownMenuContent", description: "The menu. Takes side, align and sideOffset." },
    { name: "DropdownMenuItem", description: 'One action. Pass render={<a href="…" />} for a link.' },
    { name: "DropdownMenuGroup", description: "Groups related items. DropdownMenuLabel must be inside one." },
    { name: "DropdownMenuLabel", description: "Names a group." },
    {
      name: "DropdownMenuCheckboxItem",
      description: "Switches one option with checked and onCheckedChange. The menu stays open.",
    },
    {
      name: "DropdownMenuRadioGroup",
      description: "Holds one value of a few. Control it with value and onValueChange.",
    },
    { name: "DropdownMenuRadioItem", description: "One value of a DropdownMenuRadioGroup." },
    { name: "DropdownMenuSeparator", description: "Parts two groups." },
    { name: "DropdownMenuShortcut", description: "Shows a keyboard shortcut. It does not listen for it." },
    { name: "DropdownMenuSub", description: "Holds a submenu. One level is enough." },
    { name: "DropdownMenuSubTrigger", description: "Opens the submenu." },
    { name: "DropdownMenuSubContent", description: "The submenu." },
  ],
  variants: [
    { prop: "variant", value: "default", meaning: "Any action." },
    { prop: "variant", value: "destructive", meaning: "Removes something. Needs a confirmation." },
  ],
  accessibility: [
    'Name an icon trigger after its row: aria-label="Actions for Ada Lovelace".',
    "Put a destructive item last, after a separator, and open an AlertDialog from it.",
    "In right-to-left languages, wrap the app in DirectionProvider from @base-ui/react/direction-provider, so the arrow keys follow the layout.",
  ],
  examples: [
    {
      title: "Actions of a table row",
      kind: "good",
      code: `import { EllipsisIcon } from "@/lib/icons"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

export function MemberActions({ name, onEdit }: { name: string; onEdit: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label={\`Actions for \${name}\`} />}><EllipsisIcon /></DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={onEdit}>Edit role</DropdownMenuItem>
        <DropdownMenuItem render={<a href="/activity" />}>View activity</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}`,
    },
    {
      title: "Deleting straight from the menu",
      kind: "bad",
      violates: "confirm-destructive",
      code: `import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

export function PageActions({ onDelete }: { onDelete: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>Actions</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem variant="destructive" onClick={onDelete}>Delete page</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}`,
    },
    {
      title: "Icon trigger without a name",
      kind: "bad",
      violates: "icon-button-name",
      code: `import { EllipsisIcon } from "@/lib/icons"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

export function PageActions() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" />}><EllipsisIcon /></DropdownMenuTrigger>
      <DropdownMenuContent><DropdownMenuItem>Rename</DropdownMenuItem></DropdownMenuContent>
    </DropdownMenu>
  )
}`,
    },
  ],
  checks: ["confirm-destructive", "icon-button-name"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme"],
  screen: { unavailable: "A menu hides actions. An agent puts the few that matter on the screen." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})
