"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { cn } from "cn"

import { followOpener } from "@/registry/sedef/lib/follow"

/** A plain string className keeps these parts usable from React Server Components. */
type StyledProps<P> = Omit<P, "className"> & { className?: string }

/** Holds the open state. Use open and onOpenChange to control it. */
function Popover(props: PopoverPrimitive.Root.Props) {
  return <PopoverPrimitive.Root {...props} />
}

/** Opens the panel. Pass render={<Button variant="outline" />} to style it. */
function PopoverTrigger(props: PopoverPrimitive.Trigger.Props) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />
}

type PopoverContentProps = StyledProps<PopoverPrimitive.Popup.Props> &
  Pick<PopoverPrimitive.Positioner.Props, "side" | "align" | "sideOffset">

/** The panel. Takes side, align and sideOffset. */
function PopoverContent({
  className,
  side = "bottom",
  align = "center",
  sideOffset = 4,
  ...props
}: PopoverContentProps) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner
        ref={followOpener}
        side={side}
        align={align}
        sideOffset={sideOffset}
        className="isolate z-50"
      >
        <PopoverPrimitive.Popup
          data-slot="popover-content"
          className={cn(
            "relative flex max-h-(--available-height) w-72 max-w-(--available-width) origin-(--transform-origin) flex-col gap-(--space-stack) overflow-y-auto rounded-xl border border-transparent floating pour text-sm text-popover-foreground p-[calc(var(--space-inset)-var(--spacing))] outline-hidden duration-150 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-[side=bottom]:data-open:slide-in-from-top-2 data-[side=top]:data-open:slide-in-from-bottom-2 motion-reduce:animate-none",
            className,
          )}
          {...props}
        />
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  )
}

/** Groups the title and description. */
function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="popover-header" className={cn("flex flex-col gap-1", className)} {...props} />
}

/** Names the panel. Give every popover one. */
function PopoverTitle({ className, ...props }: StyledProps<PopoverPrimitive.Title.Props>) {
  return (
    <PopoverPrimitive.Title
      data-slot="popover-title"
      className={cn("text-sm leading-snug font-semibold", className)}
      {...props}
    />
  )
}

/** One sentence of context. */
function PopoverDescription({ className, ...props }: StyledProps<PopoverPrimitive.Description.Props>) {
  return (
    <PopoverPrimitive.Description
      data-slot="popover-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger }
