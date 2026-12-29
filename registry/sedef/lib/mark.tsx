import { cn } from "cn"

import { smoothPlate } from "./motion"

interface MarkProps {
  /** Which child of its parent it lies under, as a selector. */
  under: string
  className?: string
}

/** Slides like a plate, where there is no bed to lie on: it is a piece of the bed itself. Its parent is positioned and isolated. */
export function Mark({ under, className }: MarkProps) {
  return (
    <span
      ref={smoothPlate}
      aria-hidden="true"
      data-under={under}
      className={cn(
        "absolute -z-1 bg-bed opacity-0 transition-opacity duration-200 data-on:opacity-100 motion-reduce:transition-none",
        className,
      )}
    />
  )
}
