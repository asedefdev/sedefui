import * as React from "react"
import { cn } from "cn"

/** Holds the place of content that is loading. Size it like that content. */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      data-busy=""
      aria-hidden="true"
      className={cn("nacre-wait relative rounded-lg bg-bed", className)}
      {...props}
    />
  )
}

export { Skeleton }
