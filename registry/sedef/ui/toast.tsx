"use client"

import * as React from "react"
import { Toast as ToastPrimitive } from "@base-ui/react/toast"
import { cn } from "cn"

import { CircleAlertIcon, CircleCheckIcon, TriangleAlertIcon, XIcon } from "@/registry/sedef/lib/icons"
import { Button } from "@/registry/sedef/ui/button"

/** What a toast says, and what can be done about it. */
type ToastOptions = {
  title: string
  description?: string
  type?: "success" | "warning" | "error"
  /** One way to respond, such as Undo. The toast then stays until it is closed. */
  action?: { label: string; onClick: () => void }
}
type ToastData = Pick<ToastOptions, "action">

const manager = ToastPrimitive.createToastManager<ToastData>()
type Added = Parameters<typeof manager.add>[0] & { id: string }

/** Toasts added while the page starts, before the Toaster listens. */
let waiting: Added[] = []
let listening = false
let count = 0

/** Shows messages from anywhere in the browser. Needs one Toaster in the root layout. */
const toast = {
  /** Closes after 5 seconds, unless it is an error or has an action. Returns the id for toast.close. */
  add: ({ title, description, type, action }: ToastOptions): string => {
    const added: Added = {
      id: `sedef-toast-${++count}`,
      title,
      description,
      type,
      timeout: type === "error" || action ? 0 : 5000,
      priority: type === "error" ? "high" : "low",
      data: { action },
    }
    if (listening) manager.add(added)
    else if (typeof window !== "undefined") waiting.push(added)
    return added.id
  },
  close: (id: string): void => {
    waiting = waiting.filter((item) => item.id !== id)
    manager.close(id)
  },
}

const mark =
  "-my-1 grid size-[calc(var(--mark-size)+0.75rem)] shrink-0 place-items-center rounded-full [&_svg]:size-(--icon-size)"

const icons = {
  success: (
    <span aria-hidden="true" className={cn(mark, "bg-success/12 text-success")}>
      <CircleCheckIcon />
    </span>
  ),
  warning: (
    <span aria-hidden="true" className={cn(mark, "bg-warning/12 text-warning")}>
      <TriangleAlertIcon />
    </span>
  ),
  error: (
    <span aria-hidden="true" className={cn(mark, "bg-destructive/12 text-destructive")}>
      <CircleAlertIcon />
    </span>
  ),
}

function ToastList({ closeLabel }: { closeLabel: string }) {
  const { toasts, close } = ToastPrimitive.useToastManager<ToastData>()
  return toasts.map((item) => {
    const action = item.data?.action
    return (
      // Its height and margin close up too, so that the others slide to their new place.
      <ToastPrimitive.Root
        key={item.id}
        toast={item}
        data-slot="toast"
        className="pointer-events-auto mt-2 h-(--toast-height) w-full overflow-clip translate-x-(--toast-swipe-movement-x) translate-y-(--toast-swipe-movement-y) rounded-2xl border border-transparent floating text-sm text-popover-foreground transition-[opacity,translate,height,margin,visibility,border-color,box-shadow] duration-200 outline-hidden focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 data-ending-style:mt-0 data-ending-style:h-0 data-ending-style:opacity-0 data-limited:invisible data-limited:mt-0 data-limited:h-0 data-limited:opacity-0 data-starting-style:mt-0 data-starting-style:h-0 data-starting-style:translate-y-3 data-starting-style:opacity-0 data-swiping:transition-none motion-reduce:transition-none"
      >
        <ToastPrimitive.Content className="flex items-start gap-3 py-[calc(var(--space-item)+0.375rem)] ps-(--space-stack) pe-[calc(var(--space-item)+0.125rem)]">
          {item.type && icons[item.type as keyof typeof icons]}
          <div className="flex min-w-0 flex-1 flex-col items-start gap-0.5 wrap-anywhere">
            <ToastPrimitive.Title className="font-medium" />
            <ToastPrimitive.Description className="text-muted-foreground" />
            {action && (
              <Button
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => {
                  action.onClick()
                  close(item.id)
                }}
              >
                {action.label}
              </Button>
            )}
          </div>
          <ToastPrimitive.Close
            data-slot="toast-close"
            aria-label={closeLabel}
            render={<Button variant="ghost" size="icon-sm" className="-my-1.5" />}
          >
            <XIcon />
          </ToastPrimitive.Close>
        </ToastPrimitive.Content>
      </ToastPrimitive.Root>
    )
  })
}

type ToasterProps = {
  /** Accessible name of the close button on every toast. */
  closeLabel: string
  /** Names the area for screen readers, for example "Notifications". F6 moves there. */
  label: string
  /** How many toasts are visible at once. Older ones come back when newer ones close. */
  limit?: number
}

/** Holds every notification. Shows the toasts. Render it once, in the root layout. closeLabel and label are required. */
function Toaster({ closeLabel, label, limit = 3 }: ToasterProps) {
  // Runs after the effects of the Provider, which has then subscribed to the manager.
  React.useEffect(() => {
    listening = true
    for (const added of waiting.splice(0)) manager.add(added)
    return () => {
      listening = false
    }
  }, [])
  return (
    <ToastPrimitive.Provider toastManager={manager} limit={limit}>
      <ToastPrimitive.Portal>
        <ToastPrimitive.Viewport
          data-slot="toaster"
          aria-label={label}
          className="pointer-events-none fixed inset-x-4 bottom-4 z-60 ms-auto flex max-w-sm flex-col-reverse rounded-xl transition outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none"
        >
          <ToastList closeLabel={closeLabel} />
        </ToastPrimitive.Viewport>
      </ToastPrimitive.Portal>
    </ToastPrimitive.Provider>
  )
}

export { Toaster, toast, type ToasterProps, type ToastOptions }
