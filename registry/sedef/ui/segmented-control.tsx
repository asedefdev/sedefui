"use client"

import * as React from "react"
import { Radio as RadioPrimitive } from "@base-ui/react/radio"
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group"
import { cn } from "cn"

import { lightOnMove } from "@/registry/sedef/lib/motion"
import { Plate } from "@/registry/sedef/lib/plate"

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
  const release = giveWay(group)
  return () => {
    choice.disconnect()
    stop?.()
    release?.()
  }
}

/** Where a name would be cut, its padding gives way first: to the least if all names fit then, or else only by some. */
function giveWay(element: HTMLElement | null) {
  if (!element?.parentElement) return
  const isCut = () =>
    [...element.querySelectorAll("[data-slot=segmented-control-item] > span")].some(
      (name) => name.scrollWidth > name.clientWidth,
    )
  const fit = () => {
    delete element.dataset.tight
    if (!isCut()) return
    element.dataset.tight = "full"
    if (isCut()) element.dataset.tight = "cut"
  }
  fit()
  const size = new ResizeObserver(fit)
  for (const one of [element.parentElement, element, element.firstElementChild]) if (one) size.observe(one)
  return () => size.disconnect()
}

/**
 * How many segments stand side by side, so that no name is cut: all of them if there is room, or else as few rows as possible,
 * each about equally long.
 */
function useColumns(isOn: boolean, children: React.ReactNode) {
  const group = React.useRef<HTMLDivElement>(null)
  const [columns, setColumns] = React.useState<number>()
  const measure = React.useCallback(() => {
    const element = group.current
    const items = [...(element?.querySelectorAll<HTMLElement>(":scope > [data-slot=segmented-control-item]") ?? [])]
    if (!element || !items.length) return
    const style = getComputedStyle(items[0]!)
    const padding = parseFloat(style.paddingInlineStart) + parseFloat(style.paddingInlineEnd)
    // The words as they are written, also where they are cut now.
    const widest = Math.max(
      ...items.map((item) => {
        const words = document.createRange()
        words.selectNodeContents(item)
        return words.getBoundingClientRect().width
      }),
    )
    // Asked for all of them in one row, it takes the room it can have.
    const before = element.style.cssText
    element.style.cssText += `;width:100%;grid-template-columns:repeat(${items.length},${Math.ceil(widest + padding)}px)`
    const own = getComputedStyle(element)
    const room = element.clientWidth - parseFloat(own.paddingInlineStart) - parseFloat(own.paddingInlineEnd)
    element.style.cssText = before
    const fit = Math.max(1, Math.floor((room + 0.5) / Math.ceil(widest + padding)))
    setColumns(Math.ceil(items.length / Math.ceil(items.length / Math.min(fit, items.length))))
  }, [])
  React.useLayoutEffect(() => {
    if (isOn) measure()
  }, [isOn, children, measure])
  React.useEffect(() => {
    const element = group.current
    if (!isOn || !element?.parentElement) return
    const size = new ResizeObserver(measure)
    // Its room, and its own height, which another density or another font changes.
    for (const one of [element.parentElement, element.firstElementChild!]) size.observe(one)
    return () => size.disconnect()
  }, [isOn, measure])
  return [group, isOn ? columns : undefined] as const
}

type SegmentedControlProps = StyledProps<RadioGroupPrimitive.Props> & {
  /** Where the names do not fit side by side, they go on in a second row instead of being cut. More than five always do. */
  wrap?: boolean
}

/** Two to five segments, or a few more with short names. Name it with aria-label or aria-labelledby, or pass it to FieldSet as render. */
function SegmentedControl({ className, children, wrap = false, style, ref, ...props }: SegmentedControlProps) {
  const isWrapped = wrap || React.Children.toArray(children).length > 5
  const [group, columns] = useColumns(isWrapped, children)
  React.useImperativeHandle(ref, () => group.current!)
  return (
    <RadioGroupPrimitive
      ref={group}
      data-slot="segmented-control"
      style={
        columns && typeof style !== "function"
          ? { gridTemplateColumns: `repeat(${columns},minmax(0,1fr))`, ...style }
          : style
      }
      className={cn(
        !isWrapped && place,
        "group/segmented relative isolate grid w-fit max-w-full auto-cols-fr rounded-lg bg-bed p-(--plate-inset) shadow-[inset_0_0_0_1px_var(--edge)]",
        columns === undefined && "grid-flow-col",
        // A finger may land a little above or below a choice. In several rows that would be the choice next to it.
        !isWrapped &&
          "pointer-coarse:*:data-[slot=segmented-control-item]:before:absolute pointer-coarse:*:data-[slot=segmented-control-item]:before:inset-x-0 pointer-coarse:*:data-[slot=segmented-control-item]:before:inset-y-[min(0px,calc((100%-2.5rem)/2))]",
        className,
      )}
      {...props}
    >
      {children}
      {isWrapped ? (
        <Plate under="[data-checked]" className="rounded-md shadow-none!" />
      ) : (
        <span
          ref={plate}
          aria-hidden="true"
          data-slot="segmented-control-thumb"
          className="nacre glide absolute inset-y-(--plate-inset) start-[calc(var(--plate-inset)+(100%-2*var(--plate-inset))*var(--segment)/var(--segments))] end-[calc(var(--plate-inset)+(100%-2*var(--plate-inset))*(var(--segments)-1-var(--segment))/var(--segments))] -z-1 rounded-md bg-plate opacity-0 group-has-[>[data-checked]]/segmented:opacity-100"
        />
      )}
    </RadioGroupPrimitive>
  )
}

/** One choice. All are as wide as the widest. */
function SegmentedControlItem({ className, children, ...props }: StyledProps<RadioPrimitive.Root.Props>) {
  const id = React.useId()
  return (
    <RadioPrimitive.Root
      data-slot="segmented-control-item"
      className={cn(
        "relative flex h-[calc(var(--control-height)-2*var(--plate-inset))] min-w-0 cursor-default items-center justify-center gap-1.5 rounded-md px-(--control-padding) whitespace-nowrap text-sm font-medium text-muted-foreground transition outline-hidden select-none group-data-[tight=cut]/segmented:px-2 group-data-[tight=full]/segmented:px-1 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-checked:text-foreground data-disabled:pointer-events-none data-disabled:opacity-50 motion-reduce:transition-none forced-colors:data-checked:outline-2 [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-size)",
        className,
      )}
      // Its own words are its name, also in a field, whose label names the group.
      aria-labelledby={props["aria-label"] === undefined ? id : undefined}
      {...props}
    >
      <span id={id} className={typeof children === "string" ? "truncate" : "contents"}>
        {children}
      </span>
    </RadioPrimitive.Root>
  )
}

export { SegmentedControl, SegmentedControlItem, type SegmentedControlProps }
