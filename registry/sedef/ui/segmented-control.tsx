"use client"

import { Radio as RadioPrimitive } from "@base-ui/react/radio"
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group"
import { cn } from "cn"

import { lightOnMove } from "@/registry/sedef/lib/motion"

/** A plain string className keeps these parts usable from React Server Components. */
type StyledProps<P> = Omit<P, "className"> & { className?: string }

/**
 * The place of the chosen segment, and how many there are. All are equally wide, so the plate needs no more to know its edges.
 * Base UI puts a hidden input next to each segment, so only the segments are counted.
 */
const place =
  "[--segment:0] [--segments:2] has-[>:nth-child(2_of_[data-slot=segmented-control-item])[data-checked]]:[--segment:1] has-[>:nth-child(3_of_[data-slot=segmented-control-item])[data-checked]]:[--segment:2] has-[>:nth-child(4_of_[data-slot=segmented-control-item])[data-checked]]:[--segment:3] has-[>:nth-child(5_of_[data-slot=segmented-control-item])[data-checked]]:[--segment:4] has-[>:nth-child(3_of_[data-slot=segmented-control-item])]:[--segments:3] has-[>:nth-child(4_of_[data-slot=segmented-control-item])]:[--segments:4] has-[>:nth-child(5_of_[data-slot=segmented-control-item])]:[--segments:5]"

/** A ref for the plate. It says which way the choice went, so that the front edge can leave first, and lets light pass. */
function plate(element: HTMLElement | null) {
  const group = element?.parentElement
  if (!element || !group) return
  const at = () =>
    [...group.querySelectorAll(":scope > [data-slot=segmented-control-item]")].findIndex((one) =>
      one.hasAttribute("data-checked"),
    )
  let was = at()
  const choice = new MutationObserver(() => {
    const now = at()
    if (now === was) return
    element.toggleAttribute("data-back", now < was)
    was = now
  })
  choice.observe(group, { subtree: true, attributeFilter: ["data-checked"] })
  const stop = lightOnMove(element)
  return () => {
    choice.disconnect()
    stop?.()
  }
}

/** Two to five segments. Name it with aria-label or aria-labelledby, or pass it to FieldSet as render. */
function SegmentedControl({ className, children, ...props }: StyledProps<RadioGroupPrimitive.Props>) {
  return (
    <RadioGroupPrimitive
      data-slot="segmented-control"
      className={cn(
        place,
        "group/segmented relative isolate grid w-fit max-w-full auto-cols-fr grid-flow-col rounded-lg bg-bed p-(--plate-inset) shadow-[inset_0_0_0_1px_var(--edge)]",
        className,
      )}
      {...props}
    >
      {children}
      <span
        ref={plate}
        aria-hidden="true"
        data-slot="segmented-control-thumb"
        className="nacre glide absolute inset-y-(--plate-inset) start-[calc(var(--plate-inset)+(100%-2*var(--plate-inset))*var(--segment)/var(--segments))] end-[calc(var(--plate-inset)+(100%-2*var(--plate-inset))*(var(--segments)-1-var(--segment))/var(--segments))] -z-1 rounded-md bg-plate opacity-0 group-has-[>[data-checked]]/segmented:opacity-100"
      />
    </RadioGroupPrimitive>
  )
}

/** One choice. All are as wide as the widest. */
function SegmentedControlItem({ className, children, ...props }: StyledProps<RadioPrimitive.Root.Props>) {
  return (
    <RadioPrimitive.Root
      data-slot="segmented-control-item"
      className={cn(
        "flex h-[calc(var(--control-height)-2*var(--plate-inset))] min-w-0 cursor-default items-center justify-center gap-1.5 rounded-md px-(--control-padding) text-sm font-medium text-muted-foreground transition outline-hidden select-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-checked:text-foreground data-disabled:pointer-events-none data-disabled:opacity-50 motion-reduce:transition-none forced-colors:data-checked:outline-2 [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-size)",
        className,
      )}
      {...props}
    >
      {typeof children === "string" ? <span className="truncate">{children}</span> : children}
    </RadioPrimitive.Root>
  )
}

export { SegmentedControl, SegmentedControlItem }
