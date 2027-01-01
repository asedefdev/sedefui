"use client"

import * as React from "react"
import { cn } from "cn"

import { CheckIcon, ClockIcon } from "@/registry/sedef/lib/icons"
import { smoothText } from "@/registry/sedef/lib/motion"
import { Plate, plateCorner } from "@/registry/sedef/lib/plate"
import { Button } from "@/registry/sedef/ui/button"

/** One thing that has to be done. */
interface StepLeft {
  id: string
  name: string
  /** The words on its button, such as "Connect". */
  action: string
  /** About how long it takes. */
  minutes?: number
  isDone?: boolean
  /** Somebody else has to do it. Says who, and since when, such as "Omar Haddad has to allow it, asked yesterday". Its button is for reminding them. */
  waits?: string
}

interface StepsLeftLabels {
  /** What is left, and how long the steps of this person take together, such as "3 steps left, about 8 minutes". minutes is 0 when none of them is theirs. */
  left: (steps: number, minutes: number) => string
  /** Stands there when nothing is left, such as "Everything is ready". */
  ready: string
  /** Such as "4 min". */
  minutes: (minutes: number) => string
  /** Stands beside a step that is done, such as "Done". */
  done: string
}

type StepsLeftProps = {
  /** What works once all are done, such as "Before the first payment". */
  title: string
  steps: StepLeft[]
  /** Opens what the step needs, or reminds whoever it waits for. While its promise runs, the button is busy. */
  onAction: (id: string) => void | Promise<void>
  labels: StepsLeftLabels
  /** The heading level that fits the page around it. */
  heading?: 2 | 3 | 4
  className?: string
}

const quiet = "duration-200 motion-reduce:transition-none"

/** What is left to do before something works, in any order. It counts what is left, says how long it takes, and whose turn it is. */
function StepsLeft({ title, steps, onAction, labels, heading = 3, className }: StepsLeftProps) {
  const id = React.useId()
  const [at, setAt] = React.useState<string>()
  const [busy, setBusy] = React.useState<string[]>([])
  const left = steps.filter(({ isDone }) => !isDone)
  const own = left.filter(({ waits }) => !waits)
  const next = own.find((one) => one.id === at) ?? own[0]
  const Heading = `h${heading}` as "h3"
  const act = async (one: StepLeft) => {
    setBusy((all) => [...all, one.id])
    try {
      await onAction(one.id)
    } finally {
      setBusy((all) => all.filter((other) => other !== one.id))
    }
  }
  return (
    <section
      data-slot="steps-left"
      aria-labelledby={id}
      className={cn("@container/steps flex w-full min-w-0 flex-col gap-(--space-stack) text-sm", className)}
    >
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <Heading id={id} className="text-pretty text-muted-foreground">
            {title}
          </Heading>
          <p role="status" className="mt-0.5 text-xl font-medium tracking-tight text-pretty">
            <span ref={smoothText} className="tabular-nums">
              {left.length
                ? labels.left(
                    left.length,
                    own.reduce((sum, { minutes = 0 }) => sum + minutes, 0),
                  )
                : labels.ready}
            </span>
          </p>
        </div>
        <span aria-hidden="true" className="flex max-w-full gap-1">
          {steps.map((one) => (
            <span
              key={one.id}
              className={cn(
                "h-1.5 w-7 min-w-1 shrink rounded-full transition-colors duration-300 motion-reduce:transition-none",
                one.isDone ? "bg-foreground/70" : one.waits ? "bg-foreground/25" : "bg-foreground/10",
              )}
            />
          ))}
        </span>
      </div>
      <ul className="relative isolate rounded-2xl bg-bed p-(--plate-inset)">
        <Plate under="[data-checked]" />
        {steps.map((one) => {
          const isNext = one === next
          const isOwn = !one.isDone && !one.waits
          return (
            <li
              key={one.id}
              data-checked={isNext ? "" : undefined}
              // The button is reached with Tab. A press anywhere on the row only brings it into sight.
              onClick={() => isOwn && setAt(one.id)}
              className={cn(
                "grid min-h-[calc(var(--row-height)+0.5rem)] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-3 @max-[11rem]/steps:grid-cols-[auto_minmax(0,1fr)] transition-colors",
                quiet,
                !isNext && isOwn && "transition-colors hover:bg-foreground/4 motion-reduce:transition-none",
                plateCorner,
              )}
            >
              <span aria-hidden="true" className="relative grid size-5 place-items-center rounded-full bg-foreground/8">
                <span
                  className={cn(
                    "absolute inset-0 rounded-full bg-foreground transition duration-300 motion-reduce:transition-none",
                    one.isDone ? "scale-100 opacity-100" : "scale-50 opacity-0",
                  )}
                />
                <CheckIcon
                  strokeWidth={3}
                  className={cn(
                    "relative size-3 text-background transition-[stroke-dashoffset,opacity] delay-100 duration-300 [stroke-dasharray:24] motion-reduce:transition-none",
                    one.isDone ? "[stroke-dashoffset:0]" : "opacity-0 [stroke-dashoffset:24]",
                  )}
                />
                <ClockIcon
                  className={cn(
                    "absolute size-3 text-muted-foreground transition-opacity",
                    quiet,
                    (one.isDone || !one.waits) && "opacity-0",
                  )}
                />
              </span>
              <span className="min-w-0 py-1.5">
                <span
                  className={cn(
                    "block text-pretty transition-colors",
                    quiet,
                    one.isDone ? "text-muted-foreground" : "font-medium",
                  )}
                >
                  {one.name}
                </span>
                {one.waits && !one.isDone && (
                  <span className="block text-xs text-pretty text-muted-foreground">{one.waits}</span>
                )}
              </span>
              {/* The button stands where the time stood. */}
              <span className="grid items-center justify-items-end *:col-start-1 *:row-start-1 @max-[11rem]/steps:col-start-2 @max-[11rem]/steps:justify-items-start">
                <span
                  ref={smoothText}
                  className={cn(
                    "pointer-events-none text-muted-foreground tabular-nums transition-opacity",
                    quiet,
                    (isNext || (one.waits && !one.isDone)) && "opacity-0",
                  )}
                >
                  {one.isDone ? labels.done : one.minutes && !one.waits ? labels.minutes(one.minutes) : ""}
                </span>
                <Button
                  inert={one.isDone}
                  size="sm"
                  variant={one.waits ? "ghost" : "default"}
                  pending={busy.includes(one.id)}
                  aria-label={`${one.action}: ${one.name}`}
                  // Tab comes here too, and what it reaches is the next one.
                  onFocus={() => isOwn && setAt(one.id)}
                  className={cn(
                    "transition",
                    quiet,
                    (one.isDone || (!isNext && !one.waits)) && "pointer-events-none opacity-0",
                    one.waits && "-me-3",
                  )}
                  onClick={(event) => {
                    event.stopPropagation()
                    void act(one)
                  }}
                >
                  {one.action}
                </Button>
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export { type StepLeft, StepsLeft, type StepsLeftLabels, type StepsLeftProps }
