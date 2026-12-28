"use client"

import * as React from "react"
import { SearchIcon } from "@/registry/sedef/lib/icons"
import { FileTextIcon, ImageIcon, UserPlusIcon } from "@/registry/sedef/lib/more-icons"
import type { Icon } from "@/registry/sedef/lib/icon"
import { Button } from "@/registry/sedef/ui/button"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/registry/sedef/ui/command"

type Entry = { value: string; label: string; icon: Icon; shortcut?: string }
type Group = { value: string; items: Entry[] }
const groups: Group[] = [
  {
    value: "Pages",
    items: [
      { value: "home", label: "Home", icon: FileTextIcon },
      { value: "pricing", label: "Pricing", icon: FileTextIcon },
    ],
  },
  {
    value: "Actions",
    items: [
      { value: "invite", label: "Invite a member", icon: UserPlusIcon, shortcut: "I" },
      { value: "upload", label: "Upload an image", icon: ImageIcon, shortcut: "U" },
    ],
  },
]

export function CommandExample() {
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <SearchIcon />
        Search
      </Button>
      <CommandDialog title="Commands" open={open} onOpenChange={setOpen} items={groups} locale="en">
        <CommandInput aria-label="Search commands" placeholder="Search pages and actions" />
        <CommandEmpty>No command found.</CommandEmpty>
        <CommandList>
          {(group: Group) => (
            <CommandGroup key={group.value} heading={group.value} items={group.items}>
              {(entry: Entry) => (
                <CommandItem key={entry.value} value={entry}>
                  <entry.icon />
                  {entry.label}
                  {entry.shortcut && <CommandShortcut>{entry.shortcut}</CommandShortcut>}
                </CommandItem>
              )}
            </CommandGroup>
          )}
        </CommandList>
      </CommandDialog>
    </>
  )
}
