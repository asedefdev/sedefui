"use client"

import * as React from "react"
import { cn } from "cn"

import { fadeOrder, smoothHeight, smoothOrder } from "@/registry/sedef/lib/motion"

type TableProps = React.ComponentProps<"table"> & {
  /** How rows get to another place. They slide in a short table that is all in sight. In one with pages, where most rows are new after each change, they fade in like the new ones. */
  reorder?: "slide" | "fade"
}

/** Scrolls sideways when it is wider than its container, and is then a tab stop, so the keyboard can scroll it too. */
function Table({ className, id, reorder = "slide", ...props }: TableProps) {
  const container = React.useRef<HTMLDivElement>(null)
  const ownId = React.useId()
  const [overflows, setOverflows] = React.useState(false)
  const [hasCaption, setHasCaption] = React.useState(false)
  const label = props["aria-labelledby"] ?? (props["aria-label"] || hasCaption ? (id ?? ownId) : undefined)

  React.useEffect(() => {
    const box = container.current
    if (!box?.firstElementChild) return
    const update = () => {
      setOverflows(box.scrollWidth > box.clientWidth)
      setHasCaption(box.querySelector("caption") !== null)
    }
    const observer = new ResizeObserver(update)
    observer.observe(box)
    observer.observe(box.firstElementChild)
    const stop = [
      smoothHeight(box),
      ...[...box.querySelectorAll("tbody")].map(reorder === "fade" ? fadeOrder : smoothOrder),
    ]
    return () => {
      observer.disconnect()
      for (const end of stop) end?.()
    }
  }, [reorder])

  return (
    <div
      ref={container}
      data-slot="table-container"
      tabIndex={overflows ? 0 : undefined}
      {...(overflows && label && { role: "region", "aria-labelledby": label })}
      className="relative w-full overflow-x-auto overflow-y-hidden rounded-md transition outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset motion-reduce:transition-none"
    >
      <table
        id={id ?? ownId}
        data-slot="table"
        className={cn("w-full caption-bottom border-separate border-spacing-0 text-sm", className)}
        {...props}
      />
    </div>
  )
}

/** Holds the row of column names. */
function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn("[&_th]:h-(--control-height) [&_th]:text-xs", className)}
      {...props}
    />
  )
}

/** Holds the records. */
function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return <tbody data-slot="table-body" className={className} {...props} />
}

/** Holds totals. */
function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "font-medium [&_td]:bg-foreground/4 [&_td:first-child]:rounded-s-lg [&_td:last-child]:rounded-e-lg",
        className,
      )}
      {...props}
    />
  )
}

type TableRowProps = React.ComponentProps<"tr"> & {
  /** Only colors the row. The checkbox in the row tells screen readers that it is selected. */
  selected?: boolean
}

/** One record. selected colors it. */
function TableRow({ className, selected = false, ...props }: TableRowProps) {
  return (
    <tr
      data-slot="table-row"
      data-selected={selected ? "" : undefined}
      className={cn("group/row", className)}
      {...props}
    />
  )
}

type Numeric = {
  /** Aligns to the end, with digits of equal width, so that amounts can be compared. */
  numeric?: boolean
}

/** No lines between the records: height, weight and the fill under the pointer keep them apart. Selected neighbors grow into one block. */
const cell =
  "h-(--row-height) px-(--control-padding) py-[min(0.25rem,calc((var(--row-height)-var(--control-height-sm))/2))] text-start align-middle transition-[background-color,border-radius,color] duration-200 motion-reduce:transition-none in-[tbody]:first:rounded-s-lg in-[tbody]:last:rounded-e-lg in-[tbody]:group-hover/row:bg-foreground/4 in-[tbody]:group-data-selected/row:bg-bed in-[tbody]:group-hover/row:group-data-selected/row:bg-bed-hover in-[[data-selected]+[data-selected]]:rounded-t-none! in-[[data-selected]:has(+[data-selected])]:rounded-b-none!"

/** The name of a column. Pass scope="row" for the name of a record. numeric aligns it with its numbers. */
function TableHead({ className, numeric = false, scope = "col", ...props }: React.ComponentProps<"th"> & Numeric) {
  return (
    <th
      data-slot="table-head"
      scope={scope}
      className={cn(
        cell,
        "font-medium whitespace-nowrap text-muted-foreground in-[tbody]:text-foreground",
        numeric && "text-end tabular-nums",
        className,
      )}
      {...props}
    />
  )
}

/** One fact. Pass numeric for amounts and counts. */
function TableCell({ className, numeric = false, ...props }: React.ComponentProps<"td"> & Numeric) {
  return (
    <td
      data-slot="table-cell"
      className={cn(cell, "whitespace-nowrap", numeric && "text-end tabular-nums", className)}
      {...props}
    />
  )
}

/** Names the table. Use className="sr-only" when a heading above it does that already. */
function TableCaption({ className, ...props }: React.ComponentProps<"caption">) {
  return (
    <caption data-slot="table-caption" className={cn("py-3 text-sm text-muted-foreground", className)} {...props} />
  )
}

export { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow }
