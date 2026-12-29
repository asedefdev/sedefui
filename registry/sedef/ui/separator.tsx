"use client"

import * as React from "react"
import { Separator as SeparatorPrimitive } from "@base-ui/react/separator"
import { cn } from "cn"

import { smoothText } from "@/registry/sedef/lib/motion"

type SeparatorProps = Omit<SeparatorPrimitive.Props, "className"> & {
  className?: string
  /** For the one place that matters, such as where somebody stopped reading. */
  strong?: boolean
  /** Says why there is a line, such as "New since you were here". Only for a horizontal one. */
  children?: React.ReactNode
}

/** Parts two groups. With words it also says why. Only the short mark before the words can be strong, the rest stays quiet. */
function Separator({ orientation = "horizontal", strong = false, className, children, ...props }: SeparatorProps) {
  const words = React.useId()
  const line = cn(
    "rounded-full transition-[width,background-color] duration-200 motion-reduce:transition-none forced-colors:bg-[CanvasText]",
    strong ? "bg-foreground" : "bg-foreground/10",
  )
  if (orientation === "vertical")
    return (
      <SeparatorPrimitive
        data-slot="separator"
        orientation="vertical"
        className={cn("h-[1em] w-0.5 shrink-0 self-center", line, className)}
        {...props}
      />
    )
  const hasWords = children !== undefined && children !== null
  return (
    <SeparatorPrimitive
      data-slot="separator"
      // What a separator holds is not read. It is read as its name.
      aria-labelledby={hasWords ? words : undefined}
      className={cn(
        "flex w-full min-w-0 items-center gap-3 text-xs transition-colors duration-200 motion-reduce:transition-none",
        strong ? "text-foreground" : "text-muted-foreground",
        className,
      )}
      {...props}
    >
      {hasWords ? (
        <>
          <span className={cn("h-0.5 shrink-0", line, strong ? "w-7" : "w-4")} />
          <span ref={smoothText} id={words} className={cn("min-w-0 tabular-nums", strong && "font-medium")}>
            {children}
          </span>
          <span className="h-0.5 min-w-4 flex-1 rounded-full bg-foreground/8 forced-colors:bg-[CanvasText]" />
        </>
      ) : (
        <span className={cn("h-0.5 flex-1", line)} />
      )}
    </SeparatorPrimitive>
  )
}

/** Facts side by side with a separator between them. When they need a second line, none stands at the start of it. */
function SeparatorRow({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    // The separator at the start of each line lies outside, where it is cut off. A focus ring is not.
    <div data-slot="separator-row" className={cn("min-w-0 text-sm [clip-path:inset(-4px)]", className)} {...props}>
      <div className="-ms-6 flex flex-wrap gap-y-1">
        {React.Children.toArray(children).map((child, index) => (
          <span key={index} className="flex max-w-full min-w-0 items-center">
            <span aria-hidden="true" className="flex w-6 shrink-0 justify-center">
              <Separator orientation="vertical" />
            </span>
            <span className="min-w-0">{child}</span>
          </span>
        ))}
      </div>
    </div>
  )
}

export { Separator, SeparatorRow, type SeparatorProps }
