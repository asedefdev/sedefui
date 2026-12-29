"use client"

import * as React from "react"
import { useDirection } from "@base-ui/react/direction-provider"
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs"
import { cn } from "cn"

import { lightOnMove, smoothHeight } from "@/registry/sedef/lib/motion"

/** A plain string className keeps these parts usable from React Server Components. */
type StyledProps<P> = Omit<P, "className"> & { className?: string }

/** Holds the chosen value. Control it with value and onValueChange. */
function Tabs({ className, ...props }: StyledProps<TabsPrimitive.Root.Props>) {
  return (
    <TabsPrimitive.Root
      ref={smoothHeight}
      data-slot="tabs"
      className={cn("flex min-w-0 flex-col gap-(--space-stack) data-[orientation=vertical]:flex-row", className)}
      {...props}
    />
  )
}

type TabsListProps = StyledProps<TabsPrimitive.List.Props> &
  /** Names the row of tabs, or points to the heading that does. */
  ({ "aria-label": string } | { "aria-labelledby": string })

/** The plate under the chosen tab. Base UI measures while it renders, so it has to render once more after the page has turned around. */
function Indicator() {
  const direction = useDirection()
  const [, measure] = React.useReducer((times: number) => times + 1, 0)
  React.useLayoutEffect(() => measure(), [direction])
  return (
    <TabsPrimitive.Indicator
      ref={lightOnMove}
      data-slot="tabs-indicator"
      className="nacre absolute top-(--active-tab-top) right-(--active-tab-right) bottom-(--active-tab-bottom) left-(--active-tab-left) -z-1 rounded-md bg-plate transition-[left,right,top,bottom] ease-out [transition-duration:400ms,200ms,400ms,200ms] data-[activation-direction=left]:[transition-duration:200ms,400ms,200ms,200ms] data-[activation-direction=up]:[transition-duration:200ms,200ms,200ms,400ms] motion-reduce:transition-none"
    />
  )
}

/** The row of tabs. Needs an aria-label. It scrolls sideways when it does not fit. */
function TabsList({ className, children, activateOnFocus = true, ...props }: TabsListProps) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      activateOnFocus={activateOnFocus}
      className={cn(
        "relative isolate flex w-fit max-w-full shrink-0 [scrollbar-width:none] overflow-x-auto rounded-lg bg-bed p-(--plate-inset) shadow-[inset_0_0_0_1px_var(--edge)] data-[orientation=vertical]:flex-col",
        className,
      )}
      {...props}
    >
      {children}
      <Indicator />
    </TabsPrimitive.List>
  )
}

/** One tab. Its value matches a TabsContent. */
function TabsTrigger({ className, ...props }: StyledProps<TabsPrimitive.Tab.Props>) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "flex h-[calc(var(--control-height)-2*var(--plate-inset))] shrink-0 items-center justify-center gap-1.5 rounded-md px-(--control-padding) text-sm font-medium whitespace-nowrap text-muted-foreground transition outline-hidden select-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-active:text-foreground data-disabled:pointer-events-none data-disabled:opacity-50 motion-reduce:transition-none forced-colors:data-active:outline-2 [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-size)",
        className,
      )}
      {...props}
    />
  )
}

/** The view of one tab. */
function TabsContent({ className, ...props }: StyledProps<TabsPrimitive.Panel.Props>) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn(
        "min-w-0 flex-1 rounded-md text-sm transition outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50 data-ending-style:hidden data-starting-style:opacity-0 motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  )
}

export { Tabs, TabsContent, TabsList, TabsTrigger }
