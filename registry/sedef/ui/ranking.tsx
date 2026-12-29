"use client"

import * as React from "react"
import { cn } from "cn"

import { smoothList } from "@/registry/sedef/lib/motion"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

/** One name with its number. */
interface RankingItem {
  id: string
  /** Such as "Google" or "/prices". */
  name: string
  value: number
}
interface RankingProps extends Omit<React.ComponentProps<"ol">, "children"> {
  /** Names the list, such as "Ways to your page". */
  label: string
  /** In the order they are shown, the most first. */
  items: RankingItem[]
  /** For the numbers, such as "en-GB". */
  locale: string
  /** As in Intl.NumberFormat, such as a currency. */
  format?: Intl.NumberFormatOptions
  /** Stands there while nothing is counted yet, such as "No visitors yet". */
  empty: string
  /** The value of a full bar. Without it, the largest one is full. Give the same to two lists that are compared. */
  max?: number
}

/** What there is most of, and how far the others are behind it. */
function Ranking({ className, label, items, locale, format, empty, max, ...props }: RankingProps) {
  const full = max ?? Math.max(0, ...items.map(({ value }) => value))
  const numbers = React.useMemo(() => new Intl.NumberFormat(locale, format), [locale, format])
  return (
    <ol
      ref={smoothList}
      data-slot="ranking"
      aria-label={label}
      className={cn("flex w-full min-w-0 flex-col text-sm", className)}
      {...props}
    >
      {items.length === 0 && (
        <li className="flex min-h-(--control-height) items-center text-pretty text-muted-foreground">{empty}</li>
      )}
      {items.map(({ id, name, value }, at) => (
        <li key={id} data-slot="ranking-item" className="pt-1.5 pb-2.5">
          <span className="flex items-baseline gap-(--space-stack)">
            <span dir="auto" className="min-w-0 flex-1 text-start wrap-anywhere">
              {name}
            </span>
            <RollingNumber className="shrink-0 font-medium">{numbers.format(value)}</RollingNumber>
          </span>
          <span aria-hidden="true" className="mt-1.5 flex h-1.5 rounded-full bg-bed">
            <span
              data-slot="ranking-bar"
              data-some={value > 0 ? "" : undefined}
              data-first={at === 0 ? "" : undefined}
              className="rounded-full data-some:min-w-1.5 bg-foreground/35 transition-[width,background-color] duration-300 data-first:bg-foreground motion-reduce:transition-none"
              style={{ width: `${full > 0 ? Math.min(100, (value / full) * 100) : 0}%` }}
            />
          </span>
        </li>
      ))}
    </ol>
  )
}

export { Ranking, type RankingItem, type RankingProps }
