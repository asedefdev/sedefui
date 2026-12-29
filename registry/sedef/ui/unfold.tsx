"use client"

import * as React from "react"
import { cn } from "cn"

import { smoothHeight } from "@/registry/sedef/lib/motion"

interface UnfoldProps extends React.ComponentProps<"div"> {
  /** What stands in it. Without anything, it closes and takes no room. */
  children?: React.ReactNode
}

/** A place that opens for what comes, and closes behind what goes. What goes can be seen until it is closed. */
function Unfold({ className, children, ...props }: UnfoldProps) {
  const isOpen = children !== undefined && children !== null && children !== false && children !== ""
  const [kept, setKept] = React.useState(children)
  if (isOpen && kept !== children) setKept(children)
  return (
    <div
      data-slot="unfold"
      data-open={isOpen ? "" : undefined}
      inert={!isOpen}
      onTransitionEnd={(event) => {
        // The end of an earlier opening can still arrive while it closes.
        const place = event.currentTarget
        if (event.target === place && !isOpen && place.getAnimations().length === 0) setKept(undefined)
      }}
      className={cn(
        "grid min-w-0 grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-200 data-open:grid-rows-[1fr] data-open:opacity-100 motion-reduce:transition-none",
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
