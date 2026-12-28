"use client"

import * as React from "react"
import { AlertDialog as AlertDialogPrimitive } from "@base-ui/react/alert-dialog"
import { cn } from "cn"

import { followOpener } from "@/registry/sedef/lib/follow"
import { Button, type ButtonProps } from "@/registry/sedef/ui/button"
import { answers } from "@/registry/sedef/ui/dialog"

/** A plain string className keeps these parts usable from React Server Components. */
type StyledProps<P> = Omit<P, "className"> & { className?: string }

const Actions = React.createContext<React.RefObject<AlertDialogPrimitive.Root.Actions | null> | null>(null)

/** Holds the open state. Control it with open and onOpenChange when a menu item opens it. */
function AlertDialog({ actionsRef, ...props }: AlertDialogPrimitive.Root.Props) {
  const ownRef = React.useRef<AlertDialogPrimitive.Root.Actions | null>(null)
  const ref = actionsRef ?? ownRef
  return (
    <Actions.Provider value={ref}>
      <AlertDialogPrimitive.Root actionsRef={ref} {...props} />
    </Actions.Provider>
  )
}

/** Opens it. Pass render={<Button variant="outline" />}, so that the red waits for the decision. */
function AlertDialogTrigger(props: AlertDialogPrimitive.Trigger.Props) {
  return <AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger" {...props} />
}

/** The window. An outside click does not close it. finalFocus takes a ref: the element that gets the focus afterwards. */
function AlertDialogContent({ className, ...props }: StyledProps<AlertDialogPrimitive.Popup.Props>) {
  return (
    <AlertDialogPrimitive.Portal>
      <AlertDialogPrimitive.Backdrop
        data-slot="alert-dialog-overlay"
        ref={followOpener}
        className="scrim fixed inset-0 z-50 duration-200 data-closed:animate-out data-closed:fade-out-0 data-open:animate-in data-open:fade-in-0 motion-reduce:animate-none"
      />
      <AlertDialogPrimitive.Viewport ref={followOpener}>
        <AlertDialogPrimitive.Popup
          data-slot="alert-dialog-content"
          data-arrives=""
          className={cn(
            "fixed inset-x-0 top-1/2 z-50 mx-auto flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-sm -translate-y-1/2 flex-col gap-(--space-section) overflow-y-auto rounded-3xl border border-transparent floating pour p-(--space-section) text-sm text-popover-foreground outline-hidden duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-97 data-closed:duration-150 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-94 motion-reduce:animate-none",
            className,
          )}
          {...props}
        />
      </AlertDialogPrimitive.Viewport>
    </AlertDialogPrimitive.Portal>
  )
}

/** Groups the title and description. */
function AlertDialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-dialog-header" className={cn("flex flex-col gap-1.5", className)} {...props} />
}

/** The question, naming what is affected: "Delete Pricing page?". Required. */
function AlertDialogTitle({ className, ...props }: StyledProps<AlertDialogPrimitive.Title.Props>) {
  return (
    <AlertDialogPrimitive.Title
      data-slot="alert-dialog-title"
      className={cn("text-xl font-semibold tracking-tight text-balance", className)}
      {...props}
    />
  )
}

/** What will be lost, and whether it can be restored. */
function AlertDialogDescription({ className, ...props }: StyledProps<AlertDialogPrimitive.Description.Props>) {
  return (
    <AlertDialogPrimitive.Description
      data-slot="alert-dialog-description"
      className={cn("text-sm text-pretty text-muted-foreground", className)}
      {...props}
    />
  )
}

/** Holds Cancel first, then the action. */
function AlertDialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-dialog-footer" className={cn(answers, className)} {...props} />
}

/** Closes without doing anything. Gets the first focus. */
function AlertDialogCancel(props: AlertDialogPrimitive.Close.Props) {
  return <AlertDialogPrimitive.Close data-slot="alert-dialog-cancel" render={<Button variant="outline" />} {...props} />
}

/** What cannot be taken back is said out loud: a full red under white words. Only its hue is the theme's, because glass changes how light the red of its text is. */
const danger =
  "bg-[oklch(from_var(--destructive)_0.51_0.165_h)] text-white hover:bg-[oklch(from_var(--destructive)_0.45_0.155_h)]"

type AlertDialogActionProps = Omit<ButtonProps, "onClick"> & {
  /** Return a promise to keep the dialog open until the work is done. If it is rejected, the dialog stays open. */
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => unknown
}

/** Runs onClick, then closes. While a returned promise is pending it is busy; if the promise is rejected, the dialog stays open. */
function AlertDialogAction({ className, variant = "destructive", onClick, ...props }: AlertDialogActionProps) {
  const actions = React.useContext(Actions)
  const [pending, setPending] = React.useState(false)
  // A ref, because a second click can arrive before React renders the pending state.
  const running = React.useRef(false)
  const mounted = React.useRef(false)
  React.useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const run = async (event: React.MouseEvent<HTMLButtonElement>) => {
    if (running.current) return
    running.current = true
    setPending(true)
    try {
      await onClick?.(event)
      // The user may have closed this dialog and opened it for something else.
      if (mounted.current) actions?.current?.close()
    } finally {
      running.current = false
      setPending(false)
    }
  }

  return (
    <Button
      data-slot="alert-dialog-action"
      variant={variant === "destructive" ? "default" : variant}
      aria-busy={pending || undefined}
      className={cn(variant === "destructive" && danger, "aria-busy:cursor-progress aria-busy:opacity-70", className)}
      {...props}
      onClick={(event) => void run(event)}
    />
  )
}

export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
}
