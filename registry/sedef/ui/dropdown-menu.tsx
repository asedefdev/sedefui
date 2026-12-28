"use client"

import * as React from "react"
import { Menu as MenuPrimitive } from "@base-ui/react/menu"
import { cn } from "cn"

import { followOpener } from "@/registry/sedef/lib/follow"
import { CheckIcon, ChevronRightIcon } from "@/registry/sedef/lib/icons"
import { smoothPlate } from "@/registry/sedef/lib/motion"

/** Lies under the row that the pointer or the keyboard is on. */
const highlight = (
  <span
    ref={smoothPlate}
    aria-hidden="true"
    data-under="[data-highlighted]"
    className="absolute -z-1 rounded-lg bg-bed opacity-0 transition-opacity duration-100 data-on:opacity-100 motion-reduce:transition-none"
  />
)

/** A plain string className keeps these parts usable from React Server Components. */
type StyledProps<P> = Omit<P, "className"> & { className?: string }

const surface =
  "relative isolate max-h-(--available-height) min-w-40 max-w-(--available-width) origin-(--transform-origin) overflow-y-auto rounded-xl border border-transparent floating pour text-sm text-popover-foreground p-1.5 outline-hidden duration-150 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-[side=bottom]:data-open:slide-in-from-top-2 data-[side=top]:data-open:slide-in-from-bottom-2 motion-reduce:animate-none"
const row =
  "relative flex min-h-(--control-height) cursor-default items-center gap-(--space-item) rounded-lg px-(--control-padding) py-1 outline-hidden select-none transition duration-100 motion-reduce:transition-none data-disabled:opacity-50 forced-colors:data-highlighted:outline-2 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-size)"

/** Holds the open state. Control it with open and onOpenChange. */
function DropdownMenu(props: MenuPrimitive.Root.Props) {
  return <MenuPrimitive.Root {...props} />
}

/** Opens the menu. Pass render={<Button />}, with an aria-label when it only shows an icon. */
function DropdownMenuTrigger(props: MenuPrimitive.Trigger.Props) {
  return <MenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props} />
}

type DropdownMenuContentProps = StyledProps<MenuPrimitive.Popup.Props> &
  Pick<MenuPrimitive.Positioner.Props, "side" | "align" | "sideOffset">

/** The menu. Takes side, align and sideOffset. */
function DropdownMenuContent({
  className,
  children,
  side = "bottom",
  align = "start",
  sideOffset = 4,
  ...props
}: DropdownMenuContentProps) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner
        ref={followOpener}
        side={side}
        align={align}
        sideOffset={sideOffset}
        className="isolate z-50"
      >
        <MenuPrimitive.Popup data-slot="dropdown-menu-content" className={cn(surface, className)} {...props}>
          {highlight}
          {children}
        </MenuPrimitive.Popup>
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

/** Groups related items. DropdownMenuLabel must be inside one. */
function DropdownMenuGroup(props: MenuPrimitive.Group.Props) {
  return <MenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />
}

/** Names a group. */
function DropdownMenuLabel({ className, ...props }: StyledProps<MenuPrimitive.GroupLabel.Props>) {
  return (
    <MenuPrimitive.GroupLabel
      data-slot="dropdown-menu-label"
      className={cn(
        "px-(--control-padding) py-[calc(var(--space-item)-0.125rem)] text-xs font-medium text-muted-foreground",
        className,
      )}
      {...props}
    />
  )
}

type DropdownMenuItemProps = StyledProps<MenuPrimitive.Item.Props> & {
  /** "destructive" is for actions that remove something. Ask in an AlertDialog first. */
  variant?: "default" | "destructive"
}

/** One action. Pass render={<a href="…" />} for a link. */
function DropdownMenuItem({ className, variant = "default", ...props }: DropdownMenuItemProps) {
  return (
    <MenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-variant={variant}
      className={cn(
        row,
        variant === "destructive" &&
          "text-destructive data-highlighted:bg-destructive/10 data-highlighted:text-destructive",
        className,
      )}
      {...props}
    />
  )
}

/** Switches one option with checked and onCheckedChange. The menu stays open. */
function DropdownMenuCheckboxItem({ className, children, ...props }: StyledProps<MenuPrimitive.CheckboxItem.Props>) {
  return (
    <MenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      className={cn(row, "pe-9", className)}
      {...props}
    >
      {children}
      <MenuPrimitive.CheckboxItemIndicator className="absolute end-3 flex transition data-ending-style:scale-50 data-ending-style:opacity-0 data-starting-style:scale-50 data-starting-style:opacity-0 motion-reduce:transition-none">
        <CheckIcon />
      </MenuPrimitive.CheckboxItemIndicator>
    </MenuPrimitive.CheckboxItem>
  )
}

/** Holds one value of a few. Control it with value and onValueChange. */
function DropdownMenuRadioGroup(props: MenuPrimitive.RadioGroup.Props) {
  return <MenuPrimitive.RadioGroup data-slot="dropdown-menu-radio-group" {...props} />
}

/** One value of a DropdownMenuRadioGroup. */
function DropdownMenuRadioItem({ className, children, ...props }: StyledProps<MenuPrimitive.RadioItem.Props>) {
  return (
    <MenuPrimitive.RadioItem data-slot="dropdown-menu-radio-item" className={cn(row, "pe-9", className)} {...props}>
      {children}
      <MenuPrimitive.RadioItemIndicator className="absolute end-3 flex transition data-ending-style:scale-50 data-ending-style:opacity-0 data-starting-style:scale-50 data-starting-style:opacity-0 motion-reduce:transition-none">
        <CheckIcon />
      </MenuPrimitive.RadioItemIndicator>
    </MenuPrimitive.RadioItem>
  )
}

/** Parts two groups. */
function DropdownMenuSeparator({ className, ...props }: StyledProps<MenuPrimitive.Separator.Props>) {
  return (
    <MenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn("mx-(--control-padding) my-1.5 h-0.5 rounded-full bg-foreground/6", className)}
      {...props}
    />
  )
}

/** Shows a keyboard shortcut. It does not listen for it. */
function DropdownMenuShortcut({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="dropdown-menu-shortcut"
      className={cn("ms-auto ps-4 font-sans text-xs tracking-widest text-muted-foreground", className)}
      {...props}
    />
  )
}

/** Holds a submenu. One level is enough. */
function DropdownMenuSub(props: MenuPrimitive.SubmenuRoot.Props) {
  return <MenuPrimitive.SubmenuRoot {...props} />
}

/** Opens the submenu. */
function DropdownMenuSubTrigger({ className, children, ...props }: StyledProps<MenuPrimitive.SubmenuTrigger.Props>) {
  return (
    <MenuPrimitive.SubmenuTrigger
      data-slot="dropdown-menu-sub-trigger"
      className={cn(row, "data-popup-open:bg-bed", className)}
      {...props}
    >
      {children}
      <ChevronRightIcon className="ms-auto rtl:rotate-180" />
    </MenuPrimitive.SubmenuTrigger>
  )
}

/** The submenu. */
function DropdownMenuSubContent({
  className,
  children,
  side = "inline-end",
  align = "start",
  sideOffset = 0,
  ...props
}: DropdownMenuContentProps) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner
        ref={followOpener}
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={-5}
        className="isolate z-50"
      >
        <MenuPrimitive.Popup data-slot="dropdown-menu-sub-content" className={cn(surface, className)} {...props}>
          {highlight}
          {children}
        </MenuPrimitive.Popup>
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

export {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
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
  DropdownMenuTrigger,
}
