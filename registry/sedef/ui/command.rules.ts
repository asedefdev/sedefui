import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "command",
  title: "Command",
  kind: "component",
  group: "Overlay",
  version: "0.1.0",
  tier: "free",
  summary: "A search box that finds and runs any command or page.",
  keywords: ["command palette", "cmdk", "command menu", "quick search", "spotlight", "quick actions"],
  useWhen: ["The app has many pages or actions, and frequent users want to reach them by keyboard."],
  avoidWhen: [
    { when: "The user picks a value for a form.", use: "Combobox." },
    { when: "A few actions belong to one item.", use: "Dropdown Menu." },
    { when: "People look for records, or for what agents did.", use: "App Search." },
  ],
  parts: [
    {
      name: "CommandDialog",
      description: "The palette in a window. title and items are required. Control it with open and onOpenChange.",
    },
    { name: "Command", description: "The same without a window, inside a page. items is required." },
    { name: "CommandInput", description: "The search box. aria-label is required." },
    { name: "CommandList", description: "Renders the matches. Its child is a function." },
    { name: "CommandEmpty", description: "Text for when nothing matches. Put it beside CommandList." },
    { name: "CommandGroup", description: "A named group. Pass heading and items." },
    {
      name: "CommandItem",
      description: "One command. onSelect runs on click and Enter, then the CommandDialog closes.",
    },
    { name: "CommandShortcut", description: "Shows a keyboard shortcut. It does not listen for it." },
    { name: "CommandSeparator", description: "Parts two groups." },
  ],
  variants: [],
  accessibility: [
    "Also give the palette a visible button. Not everyone knows the shortcut.",
    "Every command must be reachable another way too.",
    "Set locale to the language of the labels.",
  ],
  examples: [
    {
      title: "Palette with groups",
      kind: "good",
      code: `"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"

type Entry = { value: string; label: string; run: () => void }
type Group = { value: string; items: Entry[] }

export function Palette({ groups }: { groups: Group[] }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const listen = (event: KeyboardEvent) => {
      if (event.key !== "k" || !(event.metaKey || event.ctrlKey)) return
      event.preventDefault()
      setOpen(true)
    }
    document.addEventListener("keydown", listen)
    return () => document.removeEventListener("keydown", listen)
  }, [])
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>Search</Button>
      <CommandDialog title="Commands" open={open} onOpenChange={setOpen} items={groups} locale="en">
        <CommandInput aria-label="Search commands" placeholder="Type a command" />
        <CommandEmpty>No command found.</CommandEmpty>
        <CommandList>
          {(group: Group) => (
            <CommandGroup key={group.value} heading={group.value} items={group.items}>
              {(entry: Entry) => <CommandItem key={entry.value} value={entry} onSelect={entry.run}>{entry.label}</CommandItem>}
            </CommandGroup>
          )}
        </CommandList>
      </CommandDialog>
    </>
  )
}`,
    },
    {
      title: "Icon button that opens it, without a name",
      kind: "bad",
      violates: "icon-button-name",
      code: `import { SearchIcon } from "@/lib/icons"
import { Button } from "@/components/ui/button"
import { CommandDialog, CommandInput, CommandList } from "@/components/ui/command"

export function Palette({ open, setOpen }: { open: boolean; setOpen: (open: boolean) => void }) {
  return (
    <>
      <Button size="icon" variant="ghost" onClick={() => setOpen(true)}><SearchIcon /></Button>
      <CommandDialog title="Commands" open={open} onOpenChange={setOpen} items={[]}>
        <CommandInput aria-label="Search commands" />
        <CommandList />
      </CommandDialog>
    </>
  )
}`,
    },
  ],
  checks: ["icon-button-name"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme", "dialog"],
  screen: { unavailable: "It belongs to the whole app, not to one screen." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})
