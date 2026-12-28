"use client"

import * as React from "react"
import { Dialog as SheetPrimitive } from "@base-ui/react/dialog"
import { cn } from "cn"

import { followOpener } from "@/registry/sedef/lib/follow"
import { XIcon } from "@/registry/sedef/lib/icons"
import { Button } from "@/registry/sedef/ui/button"
import { DialogBody, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/registry/sedef/ui/dialog"

/** A plain string className keeps these parts usable from React Server Components. */
type StyledProps<P> = Omit<P, "className"> & { className?: string }

/** Holds the open state. Use open and onOpenChange to control it. */
function Sheet(props: SheetPrimitive.Root.Props) {
  return <SheetPrimitive.Root {...props} />
}

/** Opens it. Pass render={<Button />}. */
function SheetTrigger(props: SheetPrimitive.Trigger.Props) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

/** Closes it. Pass render={<Button variant="outline" />} for a Cancel button. */
function SheetClose(props: SheetPrimitive.Close.Props) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
}

const sides = {
  start:
    "inset-y-2 start-2 rounded-2xl w-[calc(100%-3rem)] max-w-md data-closed:slide-out-to-start data-open:slide-in-from-start",
  end: "inset-y-2 end-2 rounded-2xl w-[calc(100%-3rem)] max-w-md data-closed:slide-out-to-end data-open:slide-in-from-end",
  bottom:
    "inset-x-2 bottom-2 max-h-[calc(100dvh-3rem)] rounded-2xl data-closed:slide-out-to-bottom data-open:slide-in-from-bottom",
}

type SheetContentProps = StyledProps<SheetPrimitive.Popup.Props> & {
  /** The edge it comes from. "end" is the right edge, or the left one in right-to-left languages. */
  side?: "start" | "end" | "bottom"
  /** Accessible name of the corner close button. Without it, no button is rendered. */
  closeLabel?: string
}

/** The panel. Pass closeLabel to show a corner close button with that name. */
function SheetContent({ className, children, side = "end", closeLabel, ...props }: SheetContentProps) {
  return (
    <SheetPrimitive.Portal>
      <SheetPrimitive.Backdrop
        data-slot="sheet-overlay"
        ref={followOpener}
        className="scrim fixed inset-0 z-50 duration-200 data-closed:animate-out data-closed:fade-out-0 data-open:animate-in data-open:fade-in-0 motion-reduce:animate-none"
      />
      <SheetPrimitive.Viewport ref={followOpener}>
        <SheetPrimitive.Popup
          data-slot="sheet-content"
          data-closable={closeLabel ? "" : undefined}
          className={cn(
            // The parts shared with Dialog read data-closable from group/dialog.
            "group/dialog fixed z-50 flex flex-col overflow-y-auto border border-transparent floating text-sm text-popover-foreground outline-hidden duration-300 ease-out data-closed:animate-out data-closed:fade-out-0 data-open:animate-in motion-reduce:animate-none",
            // A form around body and footer takes over the layout, so the body still scrolls between them.
            "[&>form]:flex [&>form]:min-h-0 [&>form]:flex-1 [&>form]:flex-col",
            sides[side],
            className,
          )}
          {...props}
        >
          {children}
          {closeLabel && (
            <SheetPrimitive.Close
              data-slot="sheet-close"
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="absolute end-[calc(var(--space-section)-0.5rem)] top-[calc(var(--space-section)-0.375rem)]"
                  aria-label={closeLabel}
                />
              }
            >
              <XIcon />
            </SheetPrimitive.Close>
          )}
        </SheetPrimitive.Popup>
      </SheetPrimitive.Viewport>
    </SheetPrimitive.Portal>
  )
}

/** Groups the title and description. */
function SheetHeader(props: React.ComponentProps<typeof DialogHeader>) {
  return <DialogHeader data-slot="sheet-header" {...props} />
}

/** Names the sheet. Required. */
function SheetTitle(props: React.ComponentProps<typeof DialogTitle>) {
  return <DialogTitle data-slot="sheet-title" {...props} />
}

/** One sentence of context. */
function SheetDescription(props: React.ComponentProps<typeof DialogDescription>) {
  return <DialogDescription data-slot="sheet-description" {...props} />
}

/** Scrolls while the header and footer stay in view. */
function SheetBody(props: React.ComponentProps<typeof DialogBody>) {
  return <DialogBody data-slot="sheet-body" {...props} />
}

/** Holds the actions, primary action last. Put it beside SheetBody. */
function SheetFooter(props: React.ComponentProps<typeof DialogFooter>) {
  return <DialogFooter data-slot="sheet-footer" {...props} />
}

export {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
}
