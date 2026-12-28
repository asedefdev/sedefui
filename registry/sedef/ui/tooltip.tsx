"use client"

import * as React from "react"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"
import { cn } from "cn"

import { followOpener } from "@/registry/sedef/lib/follow"

/** Links the trigger to the hint, so that screen readers read it as a description. */
const HintId = React.createContext<string | undefined>(undefined)

/** Shares the delay between tooltips. Put one around the app. */
function TooltipProvider(props: TooltipPrimitive.Provider.Props) {
  return <TooltipPrimitive.Provider {...props} />
}

/** Holds one hint and its trigger. */
function Tooltip(props: TooltipPrimitive.Root.Props) {
  return (
    <HintId.Provider value={React.useId()}>
      <TooltipPrimitive.Root {...props} />
    </HintId.Provider>
  )
}

/** The control it explains. Pass render={<Button size="icon" aria-label="…" />}. */
function TooltipTrigger(props: TooltipPrimitive.Trigger.Props) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" aria-describedby={React.useContext(HintId)} {...props} />
}

type TooltipContentProps = Omit<TooltipPrimitive.Popup.Props, "className"> &
  Pick<TooltipPrimitive.Positioner.Props, "side" | "align" | "sideOffset"> & { className?: string }

/** The hint. Takes side, align and sideOffset. */
function TooltipContent({ className, side = "top", align = "center", sideOffset = 4, ...props }: TooltipContentProps) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner
        ref={followOpener}
        side={side}
        align={align}
        sideOffset={sideOffset}
        className="isolate z-50"
      >
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          id={React.useContext(HintId)}
          role="tooltip"
          className={cn(
            "w-fit max-w-xs origin-(--transform-origin) rounded-lg bg-foreground px-[calc(var(--space-item)+0.25rem)] py-[calc(var(--space-item)-0.125rem)] text-xs text-background shadow-float duration-150 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 motion-reduce:animate-none forced-colors:border",
            className,
          )}
          {...props}
        />
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  )
}

export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger }
