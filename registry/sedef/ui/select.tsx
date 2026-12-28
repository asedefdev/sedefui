"use client"

import * as React from "react"
import { Select as SelectPrimitive } from "@base-ui/react/select"
import { cn } from "cn"

import { followOpener, materialAt } from "@/registry/sedef/lib/follow"
import { CheckIcon, ChevronDownIcon } from "@/registry/sedef/lib/icons"
import { smoothPlate, smoothText, still } from "@/registry/sedef/lib/motion"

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

/** An element inside the field, which knows what floating things are made of there. */
const InField = React.createContext<React.RefObject<HTMLSpanElement | null> | null>(null)

type SelectProps<Value, Multiple extends boolean | undefined> = SelectPrimitive.Root.Props<Value, Multiple> & {
  /** Every choice with its label. Without it, the closed control would show the raw value. */
  items: NonNullable<SelectPrimitive.Root.Props<Value, Multiple>["items"]>
}

/** Holds the value. items is required: it gives the closed control the label of the chosen value. Control it with value and onValueChange. */
function Select<Value, Multiple extends boolean | undefined = false>(props: SelectProps<Value, Multiple>) {
  const field = React.useRef<HTMLSpanElement>(null)
  return (
    <InField value={field}>
      <SelectPrimitive.Root {...props} />
    </InField>
  )
}

/** The closed control. */
function SelectTrigger({ className, children, ...props }: StyledProps<SelectPrimitive.Trigger.Props>) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      className={cn(
        "well flex h-(--control-height) w-full min-w-0 items-center justify-between gap-2 rounded-lg px-(--control-padding) text-sm text-foreground select-none focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className,
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon ref={React.use(InField)} className="flex shrink-0 text-muted-foreground">
        <ChevronDownIcon className="size-(--icon-size)" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

/** Shows the chosen label, or the placeholder. */
function SelectValue({ className, ...props }: StyledProps<SelectPrimitive.Value.Props>) {
  return (
    <SelectPrimitive.Value
      ref={smoothText}
      data-slot="select-value"
      className={cn(
        "min-w-0 truncate transition data-placeholder:text-muted-foreground motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  )
}

/** Opens out of the field: the first thing seen is the row that was already there. In glass it pours out below the field instead. */
function unfold(popup: HTMLElement | null) {
  if (!popup || still()) return
  const start = requestAnimationFrame(() => {
    const field = document.querySelector("[data-slot=select-trigger][data-popup-open]")?.getBoundingClientRect()
    if (!field || popup.dataset.side !== "none") return
    const { top, bottom } = popup.getBoundingClientRect()
    const cut = `inset(${Math.max(0, field.top - top)}px 0px ${Math.max(0, bottom - field.bottom)}px round 1rem)`
    popup.animate(
      { clipPath: [cut, "inset(-3rem -3rem -4rem round 1.25rem)"], opacity: [0.6, 1] },
      { duration: 300, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
    )
  })
  return () => cancelAnimationFrame(start)
}

type SelectContentProps = StyledProps<SelectPrimitive.Popup.Props> &
  Pick<SelectPrimitive.Positioner.Props, "side" | "align" | "sideOffset"> & {
    /** The chosen row lies exactly over the field. Set it to false to open the list beside the field, on the given side. Glass always opens beside it, because the words of the field would shine through. */
    overField?: boolean
  }

/** Comes with the list, so it reads the material each time the list opens. */
function Placed({ overField, ...props }: SelectPrimitive.Positioner.Props & { overField: boolean }) {
  const field = React.use(InField)
  const [isGlass] = React.useState(() => field?.current != null && materialAt(field.current) === "glass")
  return <SelectPrimitive.Positioner ref={followOpener} alignItemWithTrigger={overField && !isGlass} {...props} />
}

/** The list. The chosen row lies over the field. With overField={false} it opens beside it, and takes side, align and sideOffset. */
function SelectContent({
  className,
  children,
  side = "bottom",
  align = "start",
  sideOffset = 4,
  overField = true,
  ...props
}: SelectContentProps) {
  return (
    <SelectPrimitive.Portal>
      <Placed side={side} align={align} sideOffset={sideOffset} overField={overField} className="isolate z-50">
        <SelectPrimitive.Popup
          ref={unfold}
          data-slot="select-content"
          className={cn(
            "flex max-h-[min(var(--available-height),24rem)] max-w-(--available-width) min-w-[min(var(--anchor-width),var(--available-width))] origin-(--transform-origin) flex-col rounded-xl data-[side=none]:max-h-96 data-[side=none]:max-w-[calc(100vw-1rem)] data-[side=none]:min-w-[min(calc(var(--anchor-width)+var(--spacing)*3),calc(100vw-1rem))] border border-transparent floating pour text-sm text-popover-foreground outline-hidden duration-150 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-[side=bottom]:data-open:slide-in-from-top-2 data-[side=top]:data-open:slide-in-from-bottom-2 data-[side=none]:data-open:animate-none motion-reduce:animate-none",
            className,
          )}
          {...props}
        >
          <SelectPrimitive.List className="relative isolate grid min-h-0 scroll-py-1.5 grid-cols-[minmax(0,auto)_minmax(0,1fr)_auto] overflow-y-auto overscroll-contain p-1.5 outline-hidden">
            {highlight}
            {children}
          </SelectPrimitive.List>
        </SelectPrimitive.Popup>
      </Placed>
    </SelectPrimitive.Portal>
  )
}

/** Its rows share the columns of the list, so what they say lines up. */
function SelectGroup({ className, ...props }: StyledProps<SelectPrimitive.Group.Props>) {
  return (
    <SelectPrimitive.Group
      data-slot="select-group"
      className={cn("col-span-full grid grid-cols-subgrid", className)}
      {...props}
    />
  )
}

/** Names a SelectGroup. */
function SelectLabel({ className, ...props }: StyledProps<SelectPrimitive.GroupLabel.Props>) {
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-label"
      className={cn(
        "col-span-full px-(--control-padding) py-[calc(var(--space-item)-0.125rem)] text-xs font-medium text-muted-foreground",
        className,
      )}
      {...props}
    />
  )
}

type SelectItemProps = StyledProps<SelectPrimitive.Item.Props> & {
  /** What the choice means, in a few words. It stands beside the name, and only in the list. */
  note?: React.ReactNode
}

/** One choice. note says what it means in a few words, beside the name. */
function SelectItem({ className, children, note, ...props }: SelectItemProps) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        "group/item relative col-span-full grid min-h-(--control-height) cursor-default grid-cols-subgrid items-center rounded-lg px-(--control-padding) py-1 outline-hidden select-none transition duration-100 motion-reduce:transition-none data-disabled:pointer-events-none data-disabled:opacity-50 forced-colors:data-highlighted:outline-2 [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--icon-size)",
        className,
      )}
      {...props}
    >
      <SelectPrimitive.ItemText
        className={cn(
          "flex min-w-0 items-center gap-2 wrap-anywhere transition-[font-weight] not-in-aria-multiselectable:group-data-selected/item:font-semibold motion-reduce:transition-none",
          note === undefined && "col-span-2",
        )}
      >
        {children}
      </SelectPrimitive.ItemText>
      {note !== undefined && (
        <span data-slot="select-note" className="min-w-0 truncate ps-4 text-muted-foreground">
          {note}
        </span>
      )}
      <CheckIcon
        strokeWidth={2.5}
        className="ms-3 size-(--icon-size) shrink-0 opacity-0 transition-[stroke-dashoffset,opacity] duration-300 [stroke-dasharray:24] [stroke-dashoffset:24] group-data-selected/item:opacity-100 group-data-selected/item:[stroke-dashoffset:0] motion-reduce:transition-none"
      />
    </SelectPrimitive.Item>
  )
}

/** Parts two groups. */
function SelectSeparator({ className, ...props }: StyledProps<SelectPrimitive.Separator.Props>) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn("col-span-full mx-(--control-padding) my-1.5 h-0.5 rounded-full bg-foreground/6", className)}
      {...props}
    />
  )
}

export { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue }
