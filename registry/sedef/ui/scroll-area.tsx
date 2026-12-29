"use client"

import * as React from "react"
import { ScrollArea as AreaPrimitive } from "@base-ui/react/scroll-area"
import { cn } from "cn"

import { glass } from "@/registry/sedef/lib/glass"
import { smoothText, still } from "@/registry/sedef/lib/motion"

/** Something in the list worth going to. */
interface ScrollAreaMark {
  id: string
  /** Where it lies, from 0 at the top to 1 at the end. */
  at: number
  /** Names it, such as "Loire Emballages, disputed". */
  label: string
}

type ScrollAreaProps = {
  /** Names what scrolls, such as "Payments". */
  label: string
  /** Give it a height, such as h-80. */
  className?: string
  /** What stands at the top of the view, such as "November 2026". It gets the distance from the top in pixels, and is shown beside the bar while somebody scrolls. */
  place?: (top: number) => string
  /** A press goes there. Mark only the few that somebody has to look at. */
  marks?: readonly ScrollAreaMark[]
  /** What scrolls, for a list that only draws the rows in view. */
  viewportRef?: React.RefObject<HTMLDivElement | null>
  children: React.ReactNode
}

const bar =
  "group/bar absolute z-1 flex touch-none justify-center opacity-45 transition-opacity duration-200 data-hovering:opacity-100 data-scrolling:opacity-100 motion-reduce:transition-none"
const thumb =
  "group/thumb relative rounded-full bg-foreground/25 transition-colors duration-200 group-data-hovering/bar:bg-foreground/40 active:bg-foreground/60 motion-reduce:transition-none"

/** A part of the page that scrolls by itself. Its bar says where you are, and marks what is worth going to. */
function ScrollArea({ label, className, place, marks = [], viewportRef, children }: ScrollAreaProps) {
  const own = React.useRef<HTMLDivElement>(null)
  const view = viewportRef ?? own
  const [here, setHere] = React.useState("")
  const look = () => {
    if (place && view.current) setHere(place(view.current.scrollTop))
  }
  // Also when the list itself has changed.
  React.useEffect(look)
  return (
    <AreaPrimitive.Root data-slot="scroll-area" className={cn("group/scroll relative min-w-0", className)}>
      <AreaPrimitive.Viewport
        ref={view}
        tabIndex={0}
        role="region"
        aria-label={label}
        onScroll={look}
        className="size-full rounded-[inherit] overscroll-contain transition-shadow duration-200 outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset motion-reduce:transition-none"
      >
        {/* As wide as the area and not as its longest line, so that text can be cut. What is really wider still scrolls. */}
        <AreaPrimitive.Content style={{ minWidth: "100%" }}>{children}</AreaPrimitive.Content>
      </AreaPrimitive.Viewport>
      <AreaPrimitive.Scrollbar className={cn(bar, "inset-y-4! end-1.5! w-3")}>
        <AreaPrimitive.Thumb className={cn(thumb, "min-h-7 w-1.5")}>
          {place && (
            <span
              ref={glass}
              data-slot="scroll-area-place"
              className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 rounded-full border border-transparent floating px-3 py-1 text-xs font-medium whitespace-nowrap text-popover-foreground opacity-0 transition-opacity duration-200 group-active/thumb:opacity-100 group-data-scrolling/bar:opacity-100 motion-reduce:transition-none"
            >
              <span ref={smoothText} className="tabular-nums">
                {here}
              </span>
            </span>
          )}
        </AreaPrimitive.Thumb>
      </AreaPrimitive.Scrollbar>
      <AreaPrimitive.Scrollbar
        orientation="horizontal"
        className={cn(bar, "inset-x-4! bottom-1.5! h-3 flex-col justify-center")}
      >
        <AreaPrimitive.Thumb className={cn(thumb, "h-1.5 min-w-7")} />
      </AreaPrimitive.Scrollbar>
      {/* Beside the bar, not in it: a bar is hidden from those who hear the page. */}
      {marks.length > 0 && (
        <div
          role="group"
          aria-label={label}
          className="pointer-events-none absolute inset-y-4 end-1.5 z-2 w-3 opacity-70 transition-opacity duration-200 group-hover/scroll:opacity-100 focus-within:opacity-100 motion-reduce:transition-none"
        >
          {marks.map((mark) => (
            <button
              key={mark.id}
              type="button"
              aria-label={mark.label}
              title={mark.label}
              style={{ top: `${mark.at * 100}%` }}
              onClick={() => {
                const { scrollHeight, clientHeight } = view.current!
                view.current!.scrollTo({
                  top: mark.at * scrollHeight - clientHeight / 2,
                  behavior: still() ? "auto" : "smooth",
                })
              }}
              className="pointer-events-auto absolute inset-x-0 grid h-3 -translate-y-1/2 cursor-default place-items-center outline-hidden before:h-1 before:w-2.5 before:rounded-full before:bg-warning before:transition-[scale,box-shadow] before:duration-200 hover:before:scale-150 focus-visible:before:scale-150 focus-visible:before:ring-2 focus-visible:before:ring-ring motion-reduce:before:transition-none pointer-coarse:after:absolute pointer-coarse:after:-inset-x-2 pointer-coarse:after:-inset-y-1.5"
            />
          ))}
        </div>
      )}
      <AreaPrimitive.Corner />
    </AreaPrimitive.Root>
  )
}

export { ScrollArea, type ScrollAreaMark, type ScrollAreaProps }
