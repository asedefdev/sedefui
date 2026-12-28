"use client"

import * as React from "react"
import { Collapsible } from "@base-ui/react/collapsible"
import { cn } from "cn"

import { BotIcon, ChevronDownIcon, UserIcon } from "@/registry/sedef/lib/icons"
import { smoothList, smoothText } from "@/registry/sedef/lib/motion"
import { Button, type ButtonProps } from "@/registry/sedef/ui/button"

/** The app groups the events into days, because only it knows the user's time zone. */
function Timeline({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      ref={smoothList}
      data-slot="timeline"
      className={cn("relative flex w-full min-w-0 flex-col gap-(--space-section)", className)}
      {...props}
    />
  )
}

type TimelineDayProps = React.ComponentProps<"section"> & {
  /** Such as "Today" or "12 December". */
  label: string
  /** The heading level that fits the page around it. */
  level?: 2 | 3 | 4 | 5 | 6
}

/** A heading such as "Today" with the events of that day. The app groups the events, because it knows the time zone. */
function TimelineDay({ className, label, level = 3, children, ...props }: TimelineDayProps) {
  const id = React.useId()
  const Heading = `h${level}` as const
  return (
    <section
      data-slot="timeline-day"
      className={cn("flex min-w-0 flex-col gap-[calc(var(--space-item)*1.5)]", className)}
      {...props}
    >
      <Heading id={id} className="text-xs font-medium text-muted-foreground">
        {label}
      </Heading>
      <ol ref={smoothList} aria-labelledby={id} className="relative flex flex-col gap-(--space-inset)">
        {children}
      </ol>
    </section>
  )
}

type TimelineEventProps = React.ComponentProps<"li"> &
  (
    | { actor: "person" | "system"; actorLabel?: string; unreviewed?: never }
    | {
        actor: "agent"
        /** Says that an agent did it, such as "Invoice agent". */
        actorLabel: string
        /** Says that nobody has looked at it yet. It also turns on the agent mark. Leave it out once a person has. */
        unreviewed?: string
      }
  )

/** One event. actor says who did it. An agent needs an actorLabel. unreviewed takes the words that nobody has looked yet, and turns on the agent mark. */
function TimelineEvent({ className, actor, actorLabel, unreviewed, children, ...props }: TimelineEventProps) {
  // The words stay while they fade out.
  const [words, setWords] = React.useState(unreviewed)
  if (unreviewed && unreviewed !== words) setWords(unreviewed)
  const Icon = actor === "agent" ? BotIcon : UserIcon
  return (
    <li
      data-slot="timeline-event"
      data-actor={actor}
      data-agent-mark={actor === "agent" ? (unreviewed ? "on" : "off") : undefined}
      className={cn("group/event [--dot:calc(var(--mark-size)+0.5rem)] relative flex min-w-0 gap-3", className)}
      {...props}
    >
      {/* The way to the next event. */}
      <span
        aria-hidden="true"
        className="absolute start-[calc(var(--dot)/2-0.0625rem)] top-[calc(var(--dot)+0.25rem)] bottom-[calc(0.25rem-var(--space-inset))] w-0.5 rounded-full bg-foreground/8 in-[li:last-child]:hidden"
      />
      <span aria-hidden="true" className="grid size-(--dot) shrink-0 place-items-center">
        {actor === "system" ? (
          <span className="size-2 rounded-full bg-foreground/25" />
        ) : (
          <span className="grid size-(--dot) place-items-center rounded-full bg-foreground/8 text-muted-foreground transition-colors duration-200 group-data-[agent-mark=on]/event:bg-brand group-data-[agent-mark=on]/event:text-brand-foreground motion-reduce:transition-none">
            <Icon className="size-[calc(var(--icon-size)*0.875)]" />
          </span>
        )}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1 pt-[calc((var(--dot)-1.25rem)/2)]">
        {actorLabel && (
          <p data-slot="timeline-actor" className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
            {actorLabel}
            {words && (
              <span
                data-slot="timeline-unreviewed"
                aria-hidden={!unreviewed}
                className="rounded-full bg-brand/10 px-2 py-0.5 font-medium text-brand-text transition-opacity duration-200 aria-hidden:opacity-0 motion-reduce:transition-none"
              >
                {words}
              </span>
            )}
          </p>
        )}
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1 *:basis-full">{children}</div>
      </div>
    </li>
  )
}

/** What happened, in one sentence. */
function TimelineTitle({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="timeline-title"
      className={cn("min-w-0 flex-1 basis-0! text-sm font-medium wrap-anywhere", className)}
      {...props}
    />
  )
}

type TimelineTimeProps = React.ComponentProps<"time"> & {
  /** The exact time for machines, in ISO 8601. The children say it to people. */
  dateTime: string
}

/** When. dateTime holds the exact time for machines. */
function TimelineTime({ className, ...props }: TimelineTimeProps) {
  return (
    <time
      ref={smoothText}
      data-slot="timeline-time"
      className={cn("shrink-0 basis-auto! text-xs text-muted-foreground tabular-nums", className)}
      {...props}
    />
  )
}

type TimelineDetailProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** What opens it, such as "Why?" or "What changed". */
  label: string
  children: React.ReactNode
}

/** The reason or the difference, opened in place with its label. */
function TimelineDetail({ className, label, children, ...props }: TimelineDetailProps) {
  return (
    <Collapsible.Root data-slot="timeline-detail" className="min-w-0">
      <Collapsible.Trigger className="group/detail -ms-1.5 flex min-h-(--control-height-xs) cursor-default items-center gap-1 rounded-md px-1.5 text-xs font-medium text-muted-foreground transition outline-hidden hover:bg-foreground/6 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none">
        {label}
        <ChevronDownIcon className="size-[calc(var(--icon-size)*0.875)] transition-transform duration-200 group-data-panel-open/detail:rotate-180 motion-reduce:transition-none" />
      </Collapsible.Trigger>
      <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] duration-200 ease-out data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0 motion-reduce:transition-none">
        <div
          className={cn(
            "mt-1.5 rounded-lg bg-foreground/4 px-(--control-padding) py-(--space-item) text-sm wrap-anywhere text-muted-foreground",
            className,
          )}
          {...props}
        >
          {children}
        </div>
      </Collapsible.Panel>
    </Collapsible.Root>
  )
}

type TimelineMoreProps = Omit<ButtonProps, "pending"> & {
  onClick: NonNullable<ButtonProps["onClick"]>
  /** Older events are on their way. */
  loading?: boolean
}

/** Loads older events. While loading it keeps its size and the focus. */
function TimelineMore({ className, loading = false, ...props }: TimelineMoreProps) {
  return (
    <Button
      data-slot="timeline-more"
      variant="outline"
      size="sm"
      pending={loading}
      className={cn("self-start", className)}
      {...props}
    />
  )
}

export { Timeline, TimelineDay, TimelineDetail, TimelineEvent, TimelineMore, TimelineTime, TimelineTitle }
