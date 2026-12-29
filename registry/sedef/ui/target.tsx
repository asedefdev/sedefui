"use client"

import * as React from "react"
import { cn } from "cn"

import { along, clamp } from "@/registry/sedef/lib/draw"
import { wayOf } from "@/registry/sedef/lib/rove"
import { addDays, countOf, sayDay } from "@/registry/sedef/lib/time"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"
import { SegmentedControl, SegmentedControlItem } from "@/registry/sedef/ui/segmented-control"

/** How fast it goes, measured over some time. */
interface TargetPace {
  id: string
  /** What it is measured over, such as "Last 30 days". */
  name: string
  /** How much comes in on a day. */
  perDay: number
}
interface TargetLineLabels {
  /** Such as "of €65m". */
  of: (target: string) => string
  /** Stands there when the target is behind you. */
  done: string
  /** Such as "Reached on 12 March, 19 days early". days is 0 on the last day. */
  early: (then: { date: string; days: number }) => string
  /** Such as "Ends at €62m on 31 March, €3m short". */
  short: (then: { date: string; end: string; gap: string }) => string
}
interface TargetLabels extends TargetLineLabels {
  /** Names the choice of the pace, such as "Pace of". */
  pace: string
  /** Such as "the plan for today". Needed with plan. */
  plan?: string
  /** Names the mark on the bar, such as "target". */
  target: string
  /** What comes in on a day, and what it would take. needs is missing when nothing more is needed, or no day is left. */
  perDay: (day: { now: string; needs?: string; isEnough: boolean }) => string
}
interface TargetBase extends Omit<React.ComponentProps<"div">, "children"> {
  /** What is counted, such as "Revenue, fiscal 2027". */
  label: string
  /** The last day, such as "2027-03-31". */
  to: string
  today: string
  done: number
  format: (value: number) => string
  locale: string
}
interface TargetLineProps extends TargetBase {
  target: number
  /** How much comes in on a day. */
  perDay: number
  labels: TargetLineLabels
}
interface TargetProps extends TargetBase {
  /** What should have come in by today. */
  plan?: number
  /** The target. */
  value: number
  /** With it the target can be pulled, to see what another one would ask for. */
  onValueChange?: (target: number) => void
  /** The steps in which it is pulled. */
  step?: number
  /** One or more. With several, people choose which one counts. */
  paces: TargetPace[]
  labels: TargetLabels
}

const between = (from: string, to: string) => countOf(to) - countOf(from)
const bar =
  "[transition:width_300ms_cubic-bezier(0.2,0.8,0.2,1),inset-inline-start_300ms_cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:[transition:none]"

/** Where it ends at this pace, and on which day the target is reached. */
function reckon({
  today,
  to,
  done,
  target,
  perDay,
}: Omit<TargetBase, "label" | "format" | "locale"> & { target: number; perDay: number }) {
  const left = Math.max(0, between(today, to))
  const lands = done + perDay * left
  const isDone = done >= target
  // Without the crumbs that a computer leaves behind when it counts with cents, or it would be a day more.
  const days = perDay > 0 ? Math.ceil(Number(((target - done) / perDay).toFixed(6))) : Infinity
  return {
    left,
    lands,
    isDone,
    arrives: !isDone && days <= left ? addDays(today, days) : undefined,
  }
}

/** How much is reached, and where today's pace leads. The target can be pulled, to see what another one would ask for. */
function Target({
  className,
  label,
  to,
  today,
  done,
  plan,
  value: target,
  onValueChange,
  step = 1,
  paces,
  format,
  locale,
  labels,
  ...props
}: TargetProps) {
  const [by, setBy] = React.useState(paces[0]?.id)
  const [isPulled, setPulled] = React.useState(false)
  const track = React.useRef<HTMLDivElement>(null)
  // The bar keeps its scale while the target is pulled. It only becomes longer for one that is set from outside.
  const [room, setRoom] = React.useState(() => Math.max(target, done) * 1.25 || 1)
  const end = !isPulled && Math.max(target, done) > room ? Math.max(target, done) * 1.25 : room
  if (end !== room) setRoom(end)
  const { perDay } = paces.find(({ id }) => id === by) ?? paces[0] ?? { perDay: 0 }
  const { left, lands, isDone, arrives } = reckon({ today, to, done, target, perDay })
  const share = (amount: number) => `${clamp((amount / end) * 100, 0, 100)}%`
  const [least, most] = [Math.min(Math.ceil(done / step) * step, target), Math.floor(end / step) * step]
  const put = (amount: number) => {
    const next = Number(clamp(Math.round(amount / step) * step, least, most).toFixed(6))
    if (next !== target) onValueChange?.(next)
  }
  const long = { day: "numeric", month: "long" } as const
  const mark = "absolute start-1/2 -ms-px w-0.5 rounded-full bg-foreground/45"
  return (
    <div
      data-slot="target"
      role="group"
      aria-label={label}
      className={cn("@container/target flex min-w-0 flex-col gap-(--space-stack) text-sm", className)}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <p className="text-muted-foreground">{label}</p>
          <p className="flex flex-wrap items-baseline gap-x-2">
            <RollingNumber className="text-3xl font-medium tracking-tight">{format(done)}</RollingNumber>
            <RollingNumber className="text-muted-foreground">{labels.of(format(target))}</RollingNumber>
          </p>
        </div>
        {paces.length > 1 && (
          <SegmentedControl aria-label={labels.pace} value={by} onValueChange={(next) => setBy(next as string)}>
            {paces.map((one) => (
              <SegmentedControlItem key={one.id} value={one.id}>
                {one.name}
              </SegmentedControlItem>
            ))}
          </SegmentedControl>
        )}
      </div>
      <div>
        <div ref={track} className="relative h-11 rounded-lg bg-bed">
          <span aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-lg">
            <span
              style={{ width: share(lands) }}
              className={cn("absolute inset-y-0 start-0 rounded-e-lg bg-foreground/12", bar)}
            />
            <span
              style={{ width: share(done) }}
              className={cn("absolute inset-y-0 start-0 rounded-e-lg bg-brand", bar)}
            />
          </span>
          {onValueChange ? (
            <button
              type="button"
              role="slider"
              aria-label={labels.target}
              aria-valuemin={least}
              aria-valuemax={most}
              aria-valuenow={target}
              aria-valuetext={format(target)}
              style={{ insetInlineStart: share(target) }}
              onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId)
                setPulled(true)
              }}
              onPointerMove={(event) => isPulled && put(along(track.current!, event.clientX) * end)}
              onPointerUp={() => setPulled(false)}
              onPointerCancel={() => setPulled(false)}
              onKeyDown={(event) => {
                const way = wayOf(event)
                if (!way) return
                event.preventDefault()
                put(target + way * step)
              }}
              className={cn(
                "absolute -inset-y-1 -ms-2 w-4 cursor-ew-resize touch-none rounded-full bg-plate before:absolute before:-inset-x-1 before:inset-y-0 shadow-lifted outline-hidden focus-visible:ring-2 focus-visible:ring-ring [transition:inset-inline-start_300ms_cubic-bezier(0.2,0.8,0.2,1),box-shadow_200ms] motion-reduce:[transition:none]",
                isPulled && "[transition-duration:60ms,200ms]",
              )}
            >
              <span className={cn("inset-y-4", mark)} />
            </button>
          ) : (
            <span
              aria-hidden="true"
              style={{ insetInlineStart: share(target) }}
              className={cn("absolute -inset-y-1 -ms-0.5 w-1 rounded-full bg-foreground/45", bar)}
            />
          )}
        </div>
        <div aria-hidden="true" className="relative mt-2 h-[2lh] text-xs text-muted-foreground">
          {plan !== undefined && (
            <>
              <span
                style={{ insetInlineStart: share(plan) }}
                className={cn("absolute -top-2 -ms-px h-1.5 w-0.5 rounded-full bg-foreground/45", bar)}
              />
              <span
                style={{ width: `max(${share(plan)}, 7rem)` }}
                className={cn("absolute start-0 top-0 text-end", bar)}
              >
                <span className="block truncate">{labels.plan}</span>
                <RollingNumber className="block text-foreground">{format(plan)}</RollingNumber>
              </span>
            </>
          )}
          <span
            style={{
              insetInlineStart: `clamp(${plan === undefined ? "1.75rem" : `max(${share(plan)}, 7rem) + 2.5rem`}, ${share(target)}, 100% - 1.75rem)`,
            }}
            className={cn(
              "absolute top-0 -translate-x-1/2 text-center whitespace-nowrap rtl:translate-x-1/2",
              isPulled || bar,
            )}
          >
            {labels.target}
            <RollingNumber className="block text-foreground">{format(target)}</RollingNumber>
          </span>
        </div>
      </div>
      <div className="mt-auto flex flex-col gap-1">
        <p className="min-h-[2lh] text-lg leading-snug font-medium tracking-tight text-pretty @xl/target:min-h-lh">
          <RollingNumber>
            {isDone
              ? labels.done
              : arrives
                ? labels.early({ date: sayDay(arrives, locale, long), days: between(arrives, to) })
                : labels.short({
                    date: sayDay(to, locale, long),
                    end: format(lands),
                    gap: format(target - lands),
                  })}
          </RollingNumber>
        </p>
        <p className="min-h-lh text-muted-foreground">
          <RollingNumber>
            {labels.perDay({
              now: format(perDay),
              needs: isDone || !left ? undefined : format((target - done) / left),
              isEnough: isDone || arrives !== undefined,
            })}
          </RollingNumber>
        </p>
      </div>
    </div>
  )
}

/** The same in one line, for many targets below each other. */
function TargetLine({
  className,
  label,
  to,
  today,
  done,
  target,
  perDay,
  format,
  locale,
  labels,
  ...props
}: TargetLineProps) {
  const { lands, isDone, arrives } = reckon({ today, to, done, target, perDay })
  const end = Math.max(target, lands, done) * 1.02 || 1
  const share = (amount: number) => `${clamp((amount / end) * 100, 0, 100)}%`
  const short = { day: "numeric", month: "short" } as const
  const isShort = !isDone && !arrives
  return (
    <div
      data-slot="target-line"
      role="group"
      aria-label={label}
      className={cn("flex min-w-0 flex-col gap-1.5 text-sm", className)}
      {...props}
    >
      <p className="flex items-baseline justify-between gap-3">
        <span className="truncate font-medium">{label}</span>
        <span className="shrink-0">
          <RollingNumber>{format(done)}</RollingNumber>{" "}
          <RollingNumber className="text-muted-foreground">{labels.of(format(target))}</RollingNumber>
        </span>
      </p>
      <span aria-hidden="true" className="relative block h-2 rounded-full bg-bed">
        <span
          style={{ width: share(lands) }}
          className={cn("absolute inset-y-0 start-0 rounded-full bg-foreground/18", bar)}
        />
        <span style={{ width: share(done) }} className={cn("absolute inset-y-0 start-0 rounded-full bg-brand", bar)} />
        <span
          style={{ insetInlineStart: share(target) }}
          className={cn("absolute -inset-y-1 -ms-0.5 w-1 rounded-full bg-foreground/45", bar)}
        />
      </span>
      <p
        className={cn(
          "text-xs text-pretty transition-colors duration-200 motion-reduce:transition-none",
          isShort ? "text-warning" : "text-muted-foreground",
        )}
      >
        <RollingNumber>
          {isDone
            ? labels.done
            : arrives
              ? labels.early({ date: sayDay(arrives, locale, short), days: between(arrives, to) })
              : labels.short({ date: sayDay(to, locale, short), end: format(lands), gap: format(target - lands) })}
        </RollingNumber>
      </p>
    </div>
  )
}

export {
  Target,
  TargetLine,
  type TargetLabels,
  type TargetLineLabels,
  type TargetLineProps,
  type TargetPace,
  type TargetProps,
}
