"use client"

import * as React from "react"
import { cn } from "cn"

import { smoothText } from "@/registry/sedef/lib/motion"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

interface ProgressLabels {
  /** Such as "3,100 of 12,400 invoices". Without a total, such as "3,100 invoices so far". */
  count: (done: string, total?: string) => string
  /** What there is to do, before it begins, such as "12,400 invoices". */
  waiting: (total: string) => string
  /** Such as "10 could not be read". */
  failed: (failed: string) => string
}
interface ProgressProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Names the work, such as "Reading invoices". */
  label: string
  /** How many are over, together with those that failed. */
  done: number
  /** How many there are. Leave it out while nobody knows it yet. */
  total?: number
  /** How many of those that are over could not be done. */
  failed?: number
  state?: "waiting" | "running" | "paused" | "done"
  /** One sentence below it, such as how long it still takes and that the page can be closed. */
  note?: React.ReactNode
  locale: string
  labels: ProgressLabels
}

/** Long work in the words of the work: so many of so many. What could not be done keeps its place at the end of the bar. */
function Progress({
  className,
  label,
  done,
  total,
  failed = 0,
  state = "running",
  note,
  locale,
  labels,
  ...props
}: ProgressProps) {
  const number = (value: number) => value.toLocaleString(locale)
  const isOpen = total === undefined
  // Without a total the light passes over the whole bar, so that nobody reads a share into it.
  const share = (value: number) => (isOpen ? "0%" : `${(value / Math.max(1, total)) * 100}%`)
  const said = labels.count(number(done), isOpen ? undefined : number(total))
  return (
    <div data-slot="progress" className={cn("flex min-w-0 flex-col gap-2 text-sm", className)} {...props}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <RollingNumber className="font-medium">
          {state === "waiting" && !isOpen ? labels.waiting(number(total)) : said}
        </RollingNumber>
        <RollingNumber
          aria-hidden={!failed || undefined}
          className={cn(
            "text-muted-foreground transition-opacity duration-200 motion-reduce:transition-none",
            !failed && "opacity-0",
          )}
        >
          {failed ? labels.failed(number(failed)) : "\u00a0"}
        </RollingNumber>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={isOpen ? undefined : 0}
        aria-valuemax={total}
        aria-valuenow={isOpen ? undefined : done}
        aria-valuetext={said}
        data-busy={isOpen && state === "running" ? "" : undefined}
        className="nacre-wait relative flex h-2 overflow-hidden rounded-full bg-bed"
      >
        <span
          data-busy={state === "running" && !isOpen ? "" : undefined}
          style={{ width: share(done - failed) }}
          className={cn(
            "nacre-wait relative rounded-full bg-brand transition-[width,opacity] duration-300 ease-out [--nacre:var(--nacre-on-ink)] motion-reduce:transition-none",
            state === "paused" && "opacity-45",
          )}
        />
        <span
          style={{ width: share(failed) }}
          className="ms-0.5 rounded-full bg-warning transition-[width] duration-300 ease-out motion-reduce:transition-none"
        />
      </div>
      <p ref={smoothText} className="min-h-[1lh] text-pretty text-muted-foreground tabular-nums">
        {note}
      </p>
    </div>
  )
}

export { Progress, type ProgressLabels, type ProgressProps }
