"use client"

import * as React from "react"
import { ContextMenu as MenuPrimitive } from "@base-ui/react/context-menu"
import { cn } from "cn"

import { followOpener } from "@/registry/sedef/lib/follow"
import { smoothPlate, smoothText } from "@/registry/sedef/lib/motion"
import {
  DropdownMenuCheckboxItem,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@/registry/sedef/ui/dropdown-menu"

/** A plain string className keeps these parts usable from React Server Components. */
type StyledProps<P> = Omit<P, "className"> & { className?: string }

/** Ties the area to its menu, so that the menu takes the density and the material of where it was opened. */
const Area = React.createContext<{ id: string; area: React.RefObject<HTMLDivElement | null> } | null>(null)

/** Holds the open state. onOpenChange says when it opens. */
function ContextMenu({ onOpenChange, ...props }: MenuPrimitive.Root.Props) {
  const id = React.useId()
  const area = React.useRef<HTMLDivElement>(null)
  return (
    <Area.Provider value={React.useMemo(() => ({ id, area }), [id])}>
      <MenuPrimitive.Root
        onOpenChange={(isOpen, details) => {
          if (isOpen) area.current?.setAttribute("aria-controls", id)
          else area.current?.removeAttribute("aria-controls")
          onOpenChange?.(isOpen, details)
        }}
        {...props}
      />
    </Area.Provider>
  )
}

/** The area it belongs to. A right click opens the menu there, and so does a long press or Shift with F10. */
function ContextMenuTrigger({ className, ...props }: StyledProps<MenuPrimitive.Trigger.Props>) {
  return (
    <MenuPrimitive.Trigger
      ref={React.useContext(Area)?.area}
      data-slot="context-menu-trigger"
      // A long press opens the menu, and does not mark text.
      className={cn("select-none", className)}
      {...props}
    />
  )
}

type ContextMenuContentProps = StyledProps<MenuPrimitive.Popup.Props> & {
  /** What the menu is for: one thing by its name, or several by their number. */
  about?: React.ReactNode
  /** A few words about it, such as its number and amount. */
  note?: React.ReactNode
}

/** The menu. Its first line says what it is for, with about and note. */
function ContextMenuContent({ className, about, note, children, ...props }: ContextMenuContentProps) {
  const title = React.useId()
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner ref={followOpener} className="isolate z-50">
        <MenuPrimitive.Popup
          data-slot="context-menu-content"
          id={React.useContext(Area)?.id}
          {...(about !== undefined && { "aria-labelledby": title })}
          {...(about !== undefined && note !== undefined && { "aria-describedby": `${title}note` })}
          className={cn(
            "relative isolate max-h-(--available-height) w-60 max-w-(--available-width) origin-(--transform-origin) overflow-y-auto rounded-xl border border-transparent floating p-1.5 text-sm text-popover-foreground outline-hidden duration-150 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 motion-reduce:animate-none",
            className,
          )}
          {...props}
        >
          <span
            ref={smoothPlate}
            aria-hidden="true"
            data-under="[data-highlighted]"
            className="absolute -z-1 rounded-lg bg-bed opacity-0 transition-opacity duration-100 data-on:opacity-100 motion-reduce:transition-none"
          />
          {about !== undefined && (
            <p className="px-(--control-padding) pt-1.5 pb-2">
              <span ref={smoothText} id={title} className="block truncate font-medium tabular-nums">
                {about}
              </span>
              {note !== undefined && (
                <span
                  ref={smoothText}
                  id={`${title}note`}
                  className="block truncate text-xs text-muted-foreground tabular-nums"
                >
                  {note}
                </span>
              )}
            </p>
          )}
          {children}
        </MenuPrimitive.Popup>
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

/** One action. Pass render={<a href="…" />} for a link. */
const ContextMenuItem = DropdownMenuItem
/** Switches one option with checked and onCheckedChange. The menu stays open. */
const ContextMenuCheckboxItem = DropdownMenuCheckboxItem
/** Holds one value of a few. Control it with value and onValueChange. */
const ContextMenuRadioGroup = DropdownMenuRadioGroup
/** One value of a ContextMenuRadioGroup. */
const ContextMenuRadioItem = DropdownMenuRadioItem
/** Groups related items. ContextMenuLabel must be inside one. */
const ContextMenuGroup = DropdownMenuGroup
/** Names a group. */
const ContextMenuLabel = DropdownMenuLabel
/** Parts two groups. */
const ContextMenuSeparator = DropdownMenuSeparator
/** Shows a keyboard shortcut. It does not listen for it. */
const ContextMenuShortcut = DropdownMenuShortcut
/** Holds a submenu. One level is enough. */
const ContextMenuSub = DropdownMenuSub
/** Opens the submenu. */
const ContextMenuSubTrigger = DropdownMenuSubTrigger
/** The submenu. */
const ContextMenuSubContent = DropdownMenuSubContent

export {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
}
