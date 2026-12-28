"use client"

import * as React from "react"
import { cn } from "cn"

import { CheckIcon, CircleAlertIcon } from "@/registry/sedef/lib/icons"
import { smoothPlate } from "@/registry/sedef/lib/motion"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

type StepperProps = React.ComponentProps<"div"> & {
  /** Names the list of steps. */
  "aria-label": string
  /** Where the user is, such as "2 of 5". It is read aloud, and shown where the names do not fit. */
  progress: string
  orientation?: "horizontal" | "vertical"
}

const count = (steps: React.ReactNode): number =>
  React.Children.toArray(steps).reduce<number>(
    (sum, step) =>
      sum +
      (React.isValidElement<{ children?: React.ReactNode }>(step) && step.type === React.Fragment
        ? count(step.props.children)
        : 1),
    0,
  )

/** The steps share one bed, and the plate reaches as far as the work has got. In a narrow container the names make way, and the current one stands beneath. */
function Stepper({
  className,
  progress,
  orientation = "horizontal",
  children,
  "aria-label": label,
  ...props
}: StepperProps) {
  return (
    <div
      data-slot="stepper"
      data-orientation={orientation}
      className={cn("group/stepper @container/stepper relative w-full min-w-0", className)}
      {...props}
    >
      <ol
        aria-label={label}
        style={{ "--steps": count(children) } as React.CSSProperties}
        className="relative isolate p-(--plate-inset) [counter-reset:step] before:absolute before:inset-0 before:-z-2 before:rounded-[calc(var(--radius)+var(--plate-inset))] before:bg-bed group-data-[orientation=horizontal]/stepper:grid group-data-[orientation=horizontal]/stepper:grid-cols-[repeat(var(--steps),minmax(0,1fr))] group-data-[orientation=horizontal]/stepper:before:bottom-auto group-data-[orientation=horizontal]/stepper:before:h-[calc(var(--control-height)+var(--plate-inset)*2)]"
      >
        <li
          ref={smoothPlate}
          role="presentation"
          aria-hidden="true"
          data-all=""
          data-under="[data-reached]"
          className="nacre absolute -z-1 rounded-lg bg-plate opacity-0 shadow-raised transition-opacity duration-200 data-on:opacity-100 motion-reduce:transition-none"
        />
        {children}
      </ol>
      <p
        data-slot="stepper-progress"
        className="sr-only text-sm text-muted-foreground group-data-[orientation=horizontal]/stepper:@max-sm/stepper:not-sr-only group-data-[orientation=horizontal]/stepper:@max-sm/stepper:absolute group-data-[orientation=horizontal]/stepper:@max-sm/stepper:end-2 group-data-[orientation=horizontal]/stepper:@max-sm/stepper:top-[calc(var(--control-height)+var(--plate-inset)*2+0.5rem)]"
      >
        <RollingNumber>{progress}</RollingNumber>
      </p>
    </div>
  )
}

type StepperItemProps = Omit<React.ComponentProps<"li">, "onSelect"> & {
  /** Makes the step a button, for going back to it. */
  onSelect?: () => void
} & (
    | { state: "current" | "upcoming"; stateLabel?: string; current?: undefined }
    | {
        state: "done" | "error"
        /** Says the state in words, for people who do not see the mark. */
        stateLabel: string
        /** The user is on this step, although it is done or has an error. */
        current?: boolean
      }
  )

/** One step. Its state is done, current, upcoming or error. Done and error need a stateLabel, and current when the user is on that step. onSelect makes it a button for going back. */
function StepperItem({
  className,
  state,
  stateLabel,
  current = state === "current",
  onSelect,
  children,
  ...props
}: StepperItemProps) {
  const id = React.useId()
  const mark = "col-start-1 row-start-1 size-(--icon-size)"
  return (
    <li
      data-slot="stepper-item"
      data-state={state}
      aria-current={current ? "step" : undefined}
      className={cn("group/step group-data-[orientation=horizontal]/stepper:contents", className)}
      {...props}
    >
      <div
        data-slot="stepper-place"
        data-reached={state === "upcoming" ? undefined : ""}
        className="relative flex min-w-0 items-center justify-center rounded-lg px-2 text-sm [counter-increment:step] text-muted-foreground transition-colors duration-200 group-aria-[current=step]/step:font-semibold group-aria-[current=step]/step:text-foreground motion-reduce:transition-none group-data-[orientation=horizontal]/stepper:row-start-1 group-data-[orientation=horizontal]/stepper:h-(--control-height) group-data-[orientation=vertical]/stepper:items-start group-data-[orientation=vertical]/stepper:justify-start group-data-[orientation=vertical]/stepper:gap-2 group-data-[orientation=vertical]/stepper:px-(--control-padding) group-data-[orientation=vertical]/stepper:py-(--space-item) has-[button:hover]:text-foreground"
      >
        {/* Its room opens together with the tick, so the name does not jump. Where there is no name, a number stands in for it. */}
        <span
          aria-hidden="true"
          className="grid h-lh w-0 shrink-0 place-items-center overflow-hidden tabular-nums transition-[width,margin] duration-300 group-data-[state=done]/step:w-(--icon-size) group-data-[state=error]/step:w-(--icon-size) group-data-[orientation=horizontal]/stepper:group-data-[state=done]/step:me-1.5 group-data-[orientation=horizontal]/stepper:group-data-[state=error]/step:me-1.5 group-data-[orientation=vertical]/stepper:w-(--icon-size) @max-sm/stepper:w-(--icon-size)! @max-sm/stepper:me-0! motion-reduce:transition-none"
        >
          <span className="col-start-1 row-start-1 transition-opacity group-data-[state=done]/step:opacity-0 group-data-[state=error]/step:opacity-0 before:content-[counter(step)] group-data-[orientation=horizontal]/stepper:@sm/stepper:opacity-0 motion-reduce:transition-none" />
          <CheckIcon
            strokeWidth={2.5}
            className={cn(
              mark,
              "opacity-0 transition-[stroke-dashoffset,opacity] duration-300 [stroke-dasharray:24] [stroke-dashoffset:24] group-data-[state=done]/step:opacity-100 group-data-[state=done]/step:[stroke-dashoffset:0] motion-reduce:transition-none",
            )}
          />
          <CircleAlertIcon
            className={cn(
              mark,
              "text-destructive opacity-0 transition-opacity group-data-[state=error]/step:opacity-100 motion-reduce:transition-none",
            )}
          />
        </span>
        <span
          id={id}
          className="flex min-w-0 flex-col group-data-[orientation=horizontal]/stepper:@max-sm/stepper:sr-only group-data-[orientation=horizontal]/stepper:[&_[data-slot=stepper-description]]:sr-only group-data-[orientation=horizontal]/stepper:[&_[data-slot=stepper-title]]:truncate"
        >
          {children}
          {stateLabel && <span className="sr-only">{stateLabel}</span>}
        </span>
        {onSelect && (
          <button
            type="button"
            aria-labelledby={id}
            onClick={onSelect}
            className="absolute inset-0 cursor-default rounded-lg transition outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none"
          />
        )}
      </div>
      {/* What there is to say about the current step stands beneath the bed. When none is current, it is the first one with an error, or else the last. All of them share the place, so it stays as tall as the longest. */}
      <div
        aria-hidden="true"
        data-slot="stepper-detail"
        className="pointer-events-none col-span-full col-start-1 row-start-2 flex flex-col gap-0.5 px-1 opacity-0 transition-opacity duration-200 group-aria-[current=step]/step:opacity-100 motion-reduce:transition-none [ol:not(:has([aria-current=step]))>[data-state=error]:not([data-state=error]~*)>&]:opacity-100 [ol:not(:has([aria-current=step],[data-state=error]))>:last-child>&]:opacity-100 group-data-[orientation=vertical]/stepper:hidden has-[[data-slot=stepper-description]]:pt-[calc(var(--plate-inset)+0.5rem)] @max-sm/stepper:pt-[calc(var(--plate-inset)+0.5rem)] @max-sm/stepper:pe-20 [&_[data-slot=stepper-title]]:hidden [&_[data-slot=stepper-title]]:font-semibold [&_[data-slot=stepper-title]]:text-foreground @max-sm/stepper:[&_[data-slot=stepper-title]]:block"
      >
        {children}
      </div>
    </li>
  )
}

/** The name of the step. */
function StepperTitle({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="stepper-title" className={cn("text-sm wrap-anywhere", className)} {...props} />
}

/** One short line about the step. In a horizontal one only that of the current step is shown, beneath the bed. */
function StepperDescription({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="stepper-description"
      className={cn("text-sm font-normal wrap-anywhere text-muted-foreground", className)}
      {...props}
    />
  )
}

export { Stepper, StepperDescription, StepperItem, StepperTitle }
