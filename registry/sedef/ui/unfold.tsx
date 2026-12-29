"use client"

import * as React from "react"
import { cn } from "cn"

import { smoothHeight } from "@/registry/sedef/lib/motion"

/** A ref. Tells the place how much room its column leaves between two things, so that it can give that back while it is closed. */
function knowGap(place: HTMLElement | null) {
  const column = place?.parentElement
  if (!place || !column) return
  const look = () => {
    const { display, flexDirection, rowGap } = getComputedStyle(column)
    const gap = display.endsWith("flex") && flexDirection.startsWith("column") ? rowGap : "0px"
    if (gap === "normal" || place.style.getPropertyValue("--unfold-gap") === gap) return
    // The column has it at once, so the place must not be on its way to it.
    place.style.transition = "none"
    place.style.setProperty("--unfold-gap", gap)
    void place.offsetHeight
    place.style.transition = ""
  }
  look()
  const size = new ResizeObserver(look)
  size.observe(column)
  return () => size.disconnect()
}

interface UnfoldProps extends React.ComponentProps<"div"> {
  /** What stands in it. Without anything, it closes and takes no room. */
  children?: React.ReactNode
}

/** A place that opens for what comes, and closes behind what goes. What goes can be seen until it is closed. In a flex column, the gap beside it closes too. */
function Unfold({ className, children, ...props }: UnfoldProps) {
  const isOpen = children !== undefined && children !== null && children !== false && children !== ""
  const [kept, setKept] = React.useState(children)
  if (isOpen && kept !== children) setKept(children)
  return (
    <div
      ref={knowGap}
      data-slot="unfold"
      data-open={isOpen ? "" : undefined}
      inert={!isOpen}
      onTransitionEnd={(event) => {
        // The end of an earlier opening can still arrive while it closes.
        const place = event.currentTarget
        if (event.target === place && !isOpen && place.getAnimations().length === 0) setKept(undefined)
      }}
      className={cn(
        "grid min-w-0 grid-rows-[0fr] opacity-0 transition-[grid-template-rows,margin,opacity] duration-200 not-data-open:-mt-(--unfold-gap) data-open:grid-rows-[1fr] data-open:opacity-100 motion-reduce:transition-none",
        className,
      )}
      {...props}
    >
      <div className="min-h-0 min-w-0 overflow-clip [overflow-clip-margin:4px]">
        <div ref={smoothHeight} className="flow-root">
          {isOpen ? children : kept}
        </div>
      </div>
    </div>
  )
}

export { Unfold, type UnfoldProps }
