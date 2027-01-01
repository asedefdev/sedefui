"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { cn } from "cn"

import { followOpener } from "@/registry/sedef/lib/follow"
import { XIcon } from "@/registry/sedef/lib/icons"
import { Button } from "@/registry/sedef/ui/button"

/** A plain string className keeps these parts usable from React Server Components. */
type StyledProps<P> = Omit<P, "className"> & { className?: string }

/** Holds the open state. Use open and onOpenChange to control it. */
function Dialog(props: DialogPrimitive.Root.Props) {
  return <DialogPrimitive.Root {...props} />
}

/** Opens the dialog. Pass render={<Button />} to style it. */
function DialogTrigger(props: DialogPrimitive.Trigger.Props) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

/** Closes the dialog. Pass render={<Button variant="outline" />} for a Cancel button. */
function DialogClose(props: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

type DialogContentProps = StyledProps<DialogPrimitive.Popup.Props> & {
  /** Accessible name of the corner close button. Without it, no button is rendered. */
  closeLabel?: string
}

/** The window. Pass closeLabel to show a corner close button with that name. */
function DialogContent({ className, children, closeLabel, ...props }: DialogContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop
        data-slot="dialog-overlay"
        ref={followOpener}
        className="scrim fixed inset-0 z-50 duration-200 data-closed:animate-out data-closed:fade-out-0 data-open:animate-in data-open:fade-in-0 motion-reduce:animate-none"
      />
      <DialogPrimitive.Viewport ref={followOpener}>
        <DialogPrimitive.Popup
          data-slot="dialog-content"
          data-arrives=""
          data-closable={closeLabel ? "" : undefined}
          className={cn(
            "group/dialog fixed inset-x-0 top-1/2 z-50 mx-auto flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md -translate-y-1/2 flex-col overflow-y-auto rounded-3xl border border-transparent floating pour text-sm text-popover-foreground outline-hidden duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-97 data-closed:duration-150 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-94 motion-reduce:animate-none",
            // A form around body and footer takes over the layout, so the body still scrolls between them.
            "[&>form]:flex [&>form]:min-h-0 [&>form]:flex-col",
            className,
          )}
          {...props}
        >
          {children}
          {closeLabel && (
            <DialogPrimitive.Close
              data-slot="dialog-close"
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
            </DialogPrimitive.Close>
          )}
        </DialogPrimitive.Popup>
      </DialogPrimitive.Viewport>
    </DialogPrimitive.Portal>
  )
}

/** Groups the title and description. */
function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn(
        "flex shrink-0 flex-col gap-1.5 px-(--space-section) pt-(--space-section) group-data-closable/dialog:pe-14",
        className,
      )}
      {...props}
    />
  )
}

const focusable = "a[href], button, input, select, textarea, [tabindex]"

/** Scrolls while the header and footer stay in view. It becomes a tab stop when it overflows and holds nothing focusable. */
function DialogBody({ className, ...props }: React.ComponentProps<"div">) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [needsFocus, setNeedsFocus] = React.useState(false)

  React.useEffect(() => {
    const element = ref.current
    if (!element) return
    const update = () => setNeedsFocus(element.scrollHeight > element.clientHeight && !element.querySelector(focusable))
    update()
    const observer = new ResizeObserver(update)
    observer.observe(element)
    return () => observer.disconnect()
  }, [props.children])

  return (
    <div
      ref={ref}
      data-slot="dialog-body"
      tabIndex={needsFocus ? 0 : undefined}
      className={cn(
        "relative min-h-0 flex-1 overflow-y-auto px-(--space-section) py-(--space-section) transition outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  )
}

/** The answers lie on one bed, as wide as the window, so a quiet button needs no bed of its own. When they do not fit side by side, each gets a line of its own. */
const answers =
  "flex shrink-0 flex-wrap gap-(--plate-inset) rounded-[calc(var(--radius)+var(--plate-inset))] bg-bed p-(--plate-inset) [&>:is(a,button)]:min-w-fit [&>:is(a,button)]:flex-1 [&>:is(a,button)]:[--height:calc(var(--control-height)+0.25rem)] [&>:is(a,button)]:rounded-lg [&>.bg-bed:not(:hover)]:bg-transparent"

/** Holds one or two actions, primary action last. They share the width of the window. Put it beside DialogBody, and nothing but buttons in it. */
function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        answers,
        "mx-(--space-section) mb-(--space-section) [:not([data-slot$=body])+&]:mt-(--space-section)",
        className,
      )}
      {...props}
    />
  )
}

/** Names the dialog. Required. */
function DialogTitle({ className, ...props }: StyledProps<DialogPrimitive.Title.Props>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("text-xl font-semibold tracking-tight text-balance", className)}
      {...props}
    />
  )
}

/** One sentence of context, read out when the dialog opens. */
function DialogDescription({ className, ...props }: StyledProps<DialogPrimitive.Description.Props>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn("text-sm text-pretty text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  answers,
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
}
