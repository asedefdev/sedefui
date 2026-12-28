import * as React from "react"
import { cva } from "class-variance-authority"
import { cn } from "cn"

import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

/** The words are ink on every one. What a badge means is said by its words, and by the shape and color of its small mark. */
const badgeVariants = cva(
  "inline-flex h-[calc(var(--mark-size)+0.5rem)] w-fit max-w-full shrink-0 items-center gap-1.5 rounded-pill border border-transparent px-[calc(var(--space-item)+0.125rem)] text-xs font-medium whitespace-nowrap transition motion-reduce:transition-none [&_svg]:size-[calc(var(--icon-size)*0.75)] [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        secondary: "bg-bed text-foreground",
        outline: "bg-bed text-foreground",
        success: "bg-bed text-foreground [&_svg]:text-success",
        warning: "bg-bed text-foreground [&_svg]:text-warning",
        destructive: "bg-bed text-foreground [&_svg]:text-destructive",
      },
      /** In a list or a table the words line up with each other, so they lie on nothing. */
      bare: {
        true: "h-auto rounded-none bg-transparent px-0 text-[length:inherit] font-normal text-foreground",
        false:
          "in-[td]:h-auto in-[td]:rounded-none in-[td]:bg-transparent in-[td]:px-0 in-[td]:text-[length:inherit] in-[td]:font-normal in-[td]:text-foreground",
      },
    },
    defaultVariants: { variant: "default", bare: false },
  },
)

/** How full the mark is when nobody says so. */
const marks = {
  default: undefined,
  outline: undefined,
  secondary: { share: 0, color: undefined },
  success: { share: 1, color: "text-success" },
  warning: { share: 0.25, color: "text-warning" },
  destructive: { share: 1, color: "text-destructive" },
}
const categories = {
  1: "bg-category-1",
  2: "bg-category-2",
  3: "bg-category-3",
  4: "bg-category-4",
  5: "bg-category-5",
  6: "bg-category-6",
}

type BadgeProps = React.ComponentProps<"span"> & {
  variant?: "default" | "secondary" | "outline" | "success" | "warning" | "destructive"
  /** How far the thing has got, from 0 to 1. The mark is as full, such as half for what waits for approval. */
  share?: number
  /** Without a bed, for a list where the words line up. In a table cell it has none anyway. */
  bare?: boolean
  /** Tells groups apart by color, in place of a variant. It says nothing about status, so its mark is a tile. */
  category?: 1 | 2 | 3 | 4 | 5 | 6
}

/** The label. Text of one or two words. An icon inside takes the place of its mark. */
function Badge({ className, variant = "default", share, bare = false, category, children, ...props }: BadgeProps) {
  const mark = marks[variant]
  const full = share ?? mark?.share
  return (
    <span
      data-slot="badge"
      className={cn(
        badgeVariants({ variant: category ? "outline" : variant, bare }),
        "has-[>svg]:[&>.pearl]:hidden",
        className,
      )}
      {...props}
    >
      {category ? (
        <span
          aria-hidden="true"
          data-slot="badge-mark"
          className={cn("size-2 shrink-0 rounded-[0.1875rem]", categories[category])}
        />
      ) : (
        full !== undefined && (
          <span
            aria-hidden="true"
            data-slot="badge-mark"
            data-cut={variant === "destructive" ? "" : undefined}
            className={cn("pearl", mark?.color)}
            style={{ "--share": `${Math.max(0, Math.min(1, full)) * 100}%` } as React.CSSProperties}
          />
        )
      )}
      {typeof children === "string" ? <RollingNumber className="truncate">{children}</RollingNumber> : children}
    </span>
  )
}

export { Badge, badgeVariants, type BadgeProps }
