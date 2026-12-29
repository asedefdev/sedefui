import { cn } from "cn"

import { smoothPlate } from "./motion"

/** The corner of a plate that lies in a large bed, parallel to the corner of the bed. */
export const plateCorner = "rounded-[max(0px,calc(var(--radius)*1.5-var(--plate-inset)))]"

/** A row on a bed that can be pressed. The plate goes under it, so it only darkens a little before that. */
export const pressRow =
  "cursor-default transition-colors duration-200 outline-hidden select-none hover:bg-foreground/4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-checked:hover:bg-transparent motion-reduce:transition-none"

interface PlateProps {
  /** Which child of its parent it lies under, as a selector. */
  under: string
  className?: string
  /** A plate of ink, for a choice that weighs more than the others. */
  ink?: boolean
}

/** The plate that slides under what is chosen. Its parent is positioned and isolated, and holds what can be chosen. */
export function Plate({ under, className, ink = false }: PlateProps) {
  return (
    <span
      ref={smoothPlate}
      aria-hidden="true"
      data-under={under}
      className={cn(
        "nacre absolute -z-1 opacity-0 transition-opacity duration-200 data-on:opacity-100 motion-reduce:transition-none",
        ink ? "bg-brand [--nacre:var(--nacre-on-ink)]" : "bg-plate shadow-raised",
        plateCorner,
        className,
      )}
    />
  )
}
