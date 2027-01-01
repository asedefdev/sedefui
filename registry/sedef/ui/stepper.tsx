"use client"

import * as React from "react"
import { cn } from "cn"

import { CheckIcon, ChevronDownIcon, CircleAlertIcon, StopIcon } from "@/registry/sedef/lib/icons"
import { smoothPlate } from "@/registry/sedef/lib/motion"
import { useNow } from "@/registry/sedef/lib/use-now"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

/** Whether the steps stand one under the other. */
const Upright = React.createContext(false)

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
        <Upright value={orientation === "vertical"}>{children}</Upright>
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

type Instant = Date | string | number

type StepperItemProps = Omit<React.ComponentProps<"li">, "onSelect"> &
  (
    | { state: "current" | "upcoming"; stateLabel?: string; current?: undefined }
    | {
        /** The last three are for work that goes on by itself: it is being done, somebody stopped it, or nothing is heard of it. */
        state: "done" | "error" | "working" | "stopped" | "offline"
        /** Says the state in words, for people who do not see the mark. When it is stopped or offline, everybody sees the words. */
        stateLabel: string
        /** The user is on this step, although it is done or has an error. */
        current?: boolean
      }
  ) &
  (
    | {
        /** How long it took or may take, in words. It stands at the end of an upright one. */
        time?: string
        since?: undefined
        locale?: string
      }
    | {
        time?: undefined
        /** The instant it began. While the step is working, its time counts by itself. */
        since: Instant
        /** Such as "tr-TR", for the digits of that time. */
        locale: string
      }
  ) &
  (
    | {
        /** Makes the step a button, for going back to it. */
        onSelect?: () => void
        details?: undefined
        detailsLabel?: undefined
      }
    | {
        onSelect?: undefined
        /** What is behind the step, such as a log. An upright step becomes a button that opens it in place. A plain text is written as a log. */
        details: React.ReactNode
        /** Names the details, such as "Log". */
        detailsLabel: string
      }
  )

const clock = (seconds: number, locale: string) => {
  const [one, two] = [1, 2].map((digits) => new Intl.NumberFormat(locale, { minimumIntegerDigits: digits }))
  const [hours, minutes] = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60]
  const end = two!.format(seconds % 60)
  return hours > 0 ? `${one!.format(hours)}:${two!.format(minutes)}:${end}` : `${one!.format(minutes)}:${end}`
}

/** The time at the end of a step. It counts while the step is working, and then stays where it was. */
function StepTime({
  time,
  since,
  locale,
  isCounting,
}: {
  time?: string
  since?: Instant
  locale?: string
  isCounting: boolean
}) {
  const now = useNow(since !== undefined && isCounting ? 1000 : undefined)
  const [last, setLast] = React.useState(now)
  if (now !== undefined && now !== last) setLast(now)
  // A server does not know what time it is for the reader. The browser fills it in.
  const passed = since === undefined || last === undefined ? undefined : (last - new Date(since).getTime()) / 1000
  const said = time ?? (passed === undefined ? "–" : clock(Math.max(0, Math.floor(passed)), locale!))
  return (
    <RollingNumber
      data-slot="stepper-time"
      role={since === undefined ? undefined : "timer"}
      className="shrink-0 font-normal text-muted-foreground"
    >
      {said}
    </RollingNumber>
  )
}

/** A ref for a log. While its end is in sight, it stays in sight when more is written. */
function stayAtEnd(log: HTMLElement | null) {
  if (!log) return
  let isAtEnd = true
  const go = () => {
    if (isAtEnd) log.scrollTop = log.scrollHeight
  }
  const look = () => {
    isAtEnd = log.scrollHeight - log.scrollTop - log.clientHeight < 8
  }
  go()
  const written = new MutationObserver(go)
  written.observe(log, { childList: true, subtree: true, characterData: true })
  const size = new ResizeObserver(go)
  size.observe(log)
  log.addEventListener("scroll", look, { passive: true })
  return () => {
    written.disconnect()
    size.disconnect()
    log.removeEventListener("scroll", look)
  }
}

/** One step. Its state is done, current, upcoming or error, and for work that goes on by itself working, stopped or offline. Only current and upcoming do without a stateLabel. onSelect makes it a button for going back. */
function StepperItem({
  className,
  state,
  stateLabel,
  current = state !== "done" && state !== "upcoming" && state !== "error",
  onSelect,
  time,
  since,
  locale,
  details,
  detailsLabel,
  children,
  ...props
}: StepperItemProps) {
  const isUpright = React.useContext(Upright)
  const [isOpen, setOpen] = React.useState(false)
  const id = React.useId()
  const mark = "col-start-1 row-start-1 size-(--icon-size)"
  const isMarked = state !== "current" && state !== "upcoming"
  const isSaid = state === "stopped" || state === "offline"
  const hasDetails = isUpright && details !== undefined
  const reached = state === "upcoming" ? undefined : ""
  const hasTime = time !== undefined || since !== undefined
  const name = (
    <span
      id={id}
      className={cn(
        "flex min-w-0 flex-col",
        isUpright
          ? "flex-[1_1_7rem]"
          : "@max-sm/stepper:sr-only [&_[data-slot=stepper-description]]:sr-only [&_[data-slot=stepper-title]]:truncate",
      )}
    >
      {children}
      {stateLabel && (
        <span className={isSaid && isUpright ? "font-normal text-foreground" : "sr-only"}>{stateLabel}</span>
      )}
    </span>
  )
  return (
    <li
      data-slot="stepper-item"
      data-state={state}
      data-marked={isMarked ? "" : undefined}
      data-reached={isUpright ? reached : undefined}
      aria-current={current ? "step" : undefined}
      className={cn("group/step", isUpright ? "relative" : "contents", className)}
      {...props}
    >
      {isUpright && (
        // The way to the next step. It fills when this one is done.
        <span
          aria-hidden="true"
          data-slot="stepper-way"
          className="absolute start-[calc(var(--control-padding)+var(--icon-size)/2+0.0625rem)] top-[calc(var(--space-item)+1.375rem)] -bottom-[calc(var(--space-item)-0.125rem)] w-0.5 overflow-clip rounded-full bg-foreground/12 group-last/step:hidden before:absolute before:inset-0 before:origin-top before:scale-y-0 before:rounded-full before:bg-muted-foreground before:transition-transform before:duration-500 before:ease-[cubic-bezier(0.2,0.8,0.2,1)] group-data-[state=done]/step:before:scale-y-100 motion-reduce:before:transition-none"
        />
      )}
      <div
        data-slot="stepper-place"
        data-reached={isUpright ? undefined : reached}
        className={cn(
          "relative flex min-w-0 rounded-lg text-sm [counter-increment:step] text-muted-foreground transition-colors duration-200 group-aria-[current=step]/step:font-semibold group-aria-[current=step]/step:text-foreground has-[button:hover]:text-foreground motion-reduce:transition-none",
          isUpright
            ? "items-start gap-2 px-(--control-padding) py-(--space-item)"
            : "row-start-1 h-(--control-height) items-center justify-center px-2",
        )}
      >
        {/* Its room opens together with the mark, so the name does not jump. Where there is no name, a number stands in for it. */}
        <span
          aria-hidden="true"
          className={cn(
            "grid h-lh shrink-0 place-items-center tabular-nums",
            isUpright
              ? "w-[calc(var(--icon-size)+0.25rem)]"
              : "w-0 overflow-hidden transition-[width,margin] duration-300 group-data-marked/step:me-1.5 group-data-marked/step:w-(--icon-size) @max-sm/stepper:me-0! @max-sm/stepper:w-(--icon-size)! motion-reduce:transition-none",
          )}
        >
          <span
            className={cn(
              "col-start-1 row-start-1 transition-opacity group-data-marked/step:opacity-0 before:content-[counter(step)] motion-reduce:transition-none",
              !isUpright && "@sm/stepper:opacity-0",
            )}
          />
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
          <StopIcon
            className={cn(
              mark,
              "opacity-0 transition-opacity group-data-[state=stopped]/step:opacity-100 motion-reduce:transition-none",
            )}
          />
          <span
            data-slot="stepper-ring"
            data-busy={state === "working" || state === "offline" ? "" : undefined}
            data-still={state === "offline" ? "" : undefined}
            className={cn("nacre-ring", mark, isUpright && "size-[calc(var(--icon-size)+0.25rem)]")}
          />
        </span>
        {isUpright ? (
          // Where both do not fit beside each other, the time goes under the name. Its place is the same in every step, whether there is something to open or not.
          <span
            className={cn(
              "flex min-w-0 flex-1 flex-wrap gap-x-2",
              hasTime &&
                !hasDetails &&
                "group-has-[[data-slot=stepper-chevron]]/stepper:me-[calc(var(--icon-size)+0.5rem)]",
            )}
          >
            {name}
            {hasTime && <StepTime time={time} since={since} locale={locale} isCounting={state === "working"} />}
          </span>
        ) : (
          name
        )}
        {hasDetails && (
          <ChevronDownIcon
            aria-hidden="true"
            data-slot="stepper-chevron"
            className={cn(
              "h-lh w-(--icon-size) shrink-0 transition-transform duration-200 motion-reduce:transition-none",
              isOpen && "rotate-180",
            )}
          />
        )}
        {(onSelect || hasDetails) && (
          <button
            type="button"
            aria-labelledby={hasDetails ? `${id} ${id}-label` : id}
            aria-expanded={hasDetails ? isOpen : undefined}
            aria-controls={hasDetails ? `${id}-details` : undefined}
            onClick={hasDetails ? () => setOpen(!isOpen) : onSelect}
            className="absolute inset-0 cursor-default rounded-lg transition outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none"
          />
        )}
      </div>
      {hasDetails && (
        <span id={`${id}-label`} hidden>
          {detailsLabel}
        </span>
      )}
      {hasDetails && (
        <div
          id={`${id}-details`}
          inert={!isOpen}
          className={cn(
            "grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
            isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0",
          )}
        >
          <div className="min-h-0 overflow-clip ps-[calc(var(--control-padding)+var(--icon-size)+0.75rem)] pe-(--control-padding)">
            <div
              ref={stayAtEnd}
              role="region"
              aria-labelledby={`${id}-label`}
              tabIndex={0}
              className={cn(
                "mb-(--space-item) max-h-56 overflow-auto overscroll-contain rounded-lg bg-bed p-(--space-item) text-xs transition-shadow outline-hidden focus-visible:inset-ring-3 focus-visible:inset-ring-ring/50 motion-reduce:transition-none",
                typeof details === "string" && "font-mono wrap-anywhere whitespace-pre-wrap",
              )}
            >
              {details}
            </div>
          </div>
        </div>
      )}
      {/* What there is to say about the current step stands beneath the bed. When none is current, it is the first one with an error, or else the last. All of them share the place, so it stays as tall as the longest. */}
      {!isUpright && (
        <div
          aria-hidden="true"
          data-slot="stepper-detail"
          className={cn(
            "pointer-events-none col-span-full col-start-1 row-start-2 flex flex-col gap-0.5 px-1 opacity-0 transition-opacity duration-200 group-aria-[current=step]/step:opacity-100 has-[[data-slot=stepper-description]]:pt-[calc(var(--plate-inset)+0.5rem)] @max-sm/stepper:pe-20 @max-[13rem]/stepper:pe-16 @max-sm/stepper:pt-[calc(var(--plate-inset)+0.5rem)] motion-reduce:transition-none [&_[data-slot=stepper-title]]:hidden [&_[data-slot=stepper-title]]:font-semibold [&_[data-slot=stepper-title]]:text-foreground @max-sm/stepper:[&_[data-slot=stepper-title]]:block [ol:not(:has([aria-current=step]))>[data-state=error]:not([data-state=error]~*)>&]:opacity-100 [ol:not(:has([aria-current=step],[data-state=error]))>:last-child>&]:opacity-100",
            isSaid && "pt-[calc(var(--plate-inset)+0.5rem)]",
          )}
        >
          {children}
          {isSaid && <span className="text-sm">{stateLabel}</span>}
        </div>
      )}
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
