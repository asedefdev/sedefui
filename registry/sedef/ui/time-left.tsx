"use client"

import * as React from "react"
import { cn } from "cn"

import { smoothText } from "@/registry/sedef/lib/motion"
import { sayLength } from "@/registry/sedef/lib/time"
import { useNow } from "@/registry/sedef/lib/use-now"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

type Instant = Date | string | number

interface TimeLeftProps extends Omit<React.ComponentProps<"div">, "ref"> {
  /** When the time began and when it is up. Two instants, such as "2027-01-12T17:00:00Z", so they are the same for people everywhere. */
  start: Instant
  end: Instant
  /** Without it, the clock counts by itself. */
  now?: Instant
  /** From so many seconds before the end, it is said that little time is left. */
  soon?: number
  labels: {
    /** Follows the time, such as "left". */
    left: string
    /** Follows the time once little is left, such as "left, answer soon". */
    soon: string
    /** Stands beside 00:00, such as "Time is up". */
    over: string
  }
  /** Such as "tr-TR". */
  locale: string
  /** "line" is one line of small text, for a row or a header. */
  variant?: "default" | "line"
  /** What happens when the time is up. */
  children?: React.ReactNode
  /** What happened, once it is up. */
  after?: React.ReactNode
  /** Such as a button that gives more time. */
  action?: React.ReactNode
}

const secondsOf = (instant: Instant) => new Date(instant).getTime() / 1000
const clock = (seconds: number, locale: string) => {
  const two = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 })
  return `${two.format(Math.floor(seconds / 60))}:${two.format(seconds % 60)}`
}

/** How much time is left, and what happens when it is up. */
function TimeLeft({
  start,
  end,
  now: given,
  soon = 300,
  labels,
  locale,
  variant = "default",
  children,
  after,
  action,
  className,
  ...props
}: TimeLeftProps) {
  const ticking = useNow(given === undefined ? 1000 : undefined)
  const now = given ?? ticking
  // A server does not know what time it is for the reader. The browser fills it in.
  const left = now === undefined ? undefined : Math.max(0, Math.ceil(secondsOf(end) - secondsOf(now)))
  const state = left === undefined || left > soon ? "left" : left === 0 ? "over" : "soon"
  const said = left === undefined ? "–" : left > 3600 ? sayLength(Math.ceil(left / 60), locale) : clock(left, locale)
  const share = left === undefined ? 1 : Math.min(1, left / Math.max(1, secondsOf(end) - secondsOf(start)))
  const words = (
    <span
      ref={smoothText}
      role="status"
      className={cn(
        "transition-colors duration-200 motion-reduce:transition-none",
        state === "left" ? "text-muted-foreground" : "font-medium text-warning",
      )}
    >
      {labels[state]}
    </span>
  )
  if (variant === "line")
    return (
      <div
        data-slot="time-left"
        data-state={state}
        className={cn("flex min-w-0 items-center gap-(--space-item) text-xs", className)}
        {...props}
      >
        <div className="flex min-w-0 flex-1 items-center gap-1.5">
          {/* A pearl that wanes. */}
          <svg
            viewBox="0 0 16 16"
            aria-hidden="true"
            className={cn(
              "size-(--mark-size) shrink-0 -rotate-90 transition-colors duration-200 motion-reduce:transition-none rtl:-scale-y-100",
              state === "left" ? "text-foreground" : "text-warning",
            )}
          >
            <circle cx="8" cy="8" r="7" className="fill-current opacity-15" />
            <circle
              cx="8"
              cy="8"
              r="3.5"
              pathLength="100"
              strokeDasharray={`${share * 100} 100`}
              className="fill-none stroke-current stroke-[7] transition-[stroke-dasharray] duration-500 motion-reduce:transition-none"
            />
          </svg>
          <RollingNumber role="timer" className="font-medium">
            {said}
          </RollingNumber>
          <span className="min-w-0 truncate">{words}</span>
        </div>
        {action}
      </div>
    )
  return (
    <div
      data-slot="time-left"
      data-state={state}
      className={cn("flex min-w-0 flex-col gap-(--space-item)", className)}
      {...props}
    >
      <div className="flex min-h-(--control-height) items-center gap-(--space-item)">
        <p className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2">
          <RollingNumber role="timer" className="text-2xl font-semibold tracking-tight">
            {said}
          </RollingNumber>
          <span className="text-sm">{words}</span>
        </p>
        {action}
      </div>
      <div aria-hidden="true" className="relative h-2.5 rounded-full bg-bed">
        <span
          data-slot="time-left-bar"
          className={cn(
            "absolute inset-y-0.5 start-0.5 min-w-1.5 rounded-full transition-[width,background-color,opacity] duration-500 ease-out motion-reduce:transition-none",
            state === "left" ? "bg-foreground" : "bg-warning",
            state === "over" && "opacity-0",
          )}
          style={{ width: `calc((100% - 0.25rem) * ${share})` }}
        />
      </div>
      {(children ?? after) !== undefined && (
        <p ref={smoothText} className="text-sm text-pretty text-muted-foreground">
          {state === "over" ? (after ?? children) : children}
        </p>
      )}
    </div>
  )
}

export { TimeLeft, type TimeLeftProps }
