"use client"

import * as React from "react"
import { cn } from "cn"

import { along, clamp } from "@/registry/sedef/lib/draw"
import { eventsOn, type HealthEvent, healthOf } from "@/registry/sedef/lib/health"
import { ChevronLeftIcon, ChevronRightIcon } from "@/registry/sedef/lib/icons"
import { lightOnMove } from "@/registry/sedef/lib/motion"
import { usePull } from "@/registry/sedef/lib/pull"
import { wayOf } from "@/registry/sedef/lib/rove"
import { countOf, dayOf, sayDay, sayLength, sayRange, sayTime } from "@/registry/sedef/lib/time"
import { Button } from "@/registry/sedef/ui/button"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

/** Something that people rely on, and when it did not work as it should. */
interface HealthService {
  id: string
  /** In the words of those who use it, such as "Payments to the bank". */
  name: string
  /** How it is now, as a sentence, such as "Works" or "Slow since 08:12". */
  now: string
  /** now says that something is wrong. */
  isTrouble?: boolean
  /** The first day on which it was watched, when that is not long ago. */
  since?: string
  events: HealthEvent[]
}
interface ServiceHealthLabels {
  /** Names the plate that is pulled over the days, such as "Day". */
  day: string
  /** Explains the marks, such as "Dark stood still, pale was slow". */
  marks: string
  /** Explains the numbers at the end, such as "worked, in 90 days". */
  worked: (days: number) => string
  /** Such as "47 min out". */
  out: (length: string) => string
  /** Such as "2 hr slow". */
  slow: (length: string) => string
  /** For what is still going on, such as "since 08:12". */
  since: (time: string) => string
  /** For a day without trouble, such as "Everything worked on this day." */
  quiet: string
  /** Name the two buttons that go to another day with trouble. */
  before: string
  after: string
}
interface ServiceHealthProps extends Omit<React.ComponentProps<"section">, "children"> {
  /** Names it for screen readers, such as "Systems". */
  label: string
  /** How things are today, as one sentence. */
  state: string
  services: HealthService[]
  /** What the clock says where the reader is, such as "2026-12-28T11:40". The last day is the one it lies in. */
  now: string
  /** How many days are shown. */
  days?: number
  /** The day that is looked at, such as "2026-12-12". */
  value: string
  onValueChange: (day: string) => void
  locale: string
  labels: ServiceHealthLabels
}

const row =
  "grid min-h-[calc(var(--row-height)+0.75rem)] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 px-3 @2xl/health:grid-cols-[minmax(0,12rem)_minmax(0,1fr)_4.5rem]"
const field = "@max-2xl/health:order-1 @max-2xl/health:col-span-2"

/** Whether the systems work. A day on which all went well is only a dot, so what is dark is what went wrong, and the plate says what it was. */
function ServiceHealth({
  className,
  label,
  state,
  services,
  now,
  days = 90,
  value,
  onValueChange,
  locale,
  labels,
  ...props
}: ServiceHealthProps) {
  const place = React.useRef<HTMLDivElement>(null)
  const pull = usePull()
  const [isPulled, setPulled] = React.useState(false)
  const first = countOf(now) - days + 1
  const health = React.useMemo(
    () => services.map(({ events, since }) => healthOf(events, days, now, since)),
    [services, days, now],
  )
  const most = Math.max(1, ...health.flatMap(({ out, slow }) => out.map((minutes, day) => minutes + slow[day]!)))
  const troubled = Array.from({ length: days }, (_, day) => day).filter((day) =>
    health.some(({ out, slow }) => out[day]! + slow[day]! > 0),
  )
  const at = clamp(countOf(value) - first, 0, days - 1)
  const [earlier, later] = [troubled.findLast((day) => day < at), troubled.find((day) => day > at)]
  const onDay = (day: number) =>
    services.flatMap((service) => eventsOn(service.events, first + day, now).map((one) => ({ ...one, service })))
  const found = onDay(at)
  const go = (day: number | undefined) => {
    if (day !== undefined && clamp(day, 0, days - 1) !== at) onValueChange(dayOf(first + clamp(day, 0, days - 1)))
  }
  const dayAt = (x: number) => clamp(Math.floor(along(place.current!, x) * days), 0, days - 1)
  const long = (day: number) => sayDay(dayOf(first + day), locale, { weekday: "long", day: "numeric", month: "long" })
  const lengthOf = ({ event, minutes }: (typeof found)[number]) =>
    labels[event.is](sayLength(Math.max(1, minutes), locale))
  // The day on which each month begins, as far as there is room behind it.
  const months = Array.from({ length: days }, (_, day) => day).filter(
    (day) => dayOf(first + day).endsWith("-01") && day < days - 6,
  )
  const lies = {
    "--day": `${100 / days}%`,
    insetInlineStart: `calc(${((at + 0.5) / days) * 100}% - max(0.625rem, var(--day) * 0.5 + 0.25rem))`,
  } as React.CSSProperties
  // Room for the day with the most trouble, so that the page below stays where it is.
  const room = clamp(Math.max(...troubled.map((day) => onDay(day).length), 1), 1, 3)
  return (
    <section
      data-slot="service-health"
      aria-label={label}
      className={cn("@container/health flex min-w-0 flex-col gap-(--space-section) text-sm", className)}
      {...props}
    >
      <p role="status" className="px-3 text-lg leading-snug font-medium text-pretty">
        <RollingNumber>{state}</RollingNumber>
      </p>
      <div>
        <div
          onPointerDown={(event) => {
            if (event.button !== 0 || !(event.target as HTMLElement).closest("[data-field]")) return
            const { clientX } = event
            const day = dayAt(clientX)
            // A day is narrow. Whoever presses beside one with trouble means that one.
            const width = place.current!.offsetWidth / days
            const near = troubled.toSorted((a, b) => Math.abs(a - day) - Math.abs(b - day))[0]
            go(near !== undefined && Math.abs(near - day) * width <= 10 ? near : day)
            const before = at
            pull(event, {
              // Up and down scrolls the page.
              isPull: (x, y) => (Math.abs(x) >= 3 ? true : Math.abs(y) < 8 && undefined),
              onPull: (_x, _y, pointer) => {
                setPulled(true)
                const next = dayAt(pointer.clientX)
                onValueChange(dayOf(first + next))
              },
              onEnd: (isMeant) => {
                setPulled(false)
                if (!isMeant) onValueChange(dayOf(first + before))
              },
            })
          }}
          className="relative isolate touch-pan-y rounded-2xl bg-bed py-(--plate-inset) select-none"
        >
          {/* As wide as the marks below it, so that the plate lies at the right day in every row. */}
          <div
            aria-hidden={services.length === 0}
            className="pointer-events-none absolute inset-0 -z-1 grid grid-cols-1 px-3 @2xl/health:grid-cols-[minmax(0,12rem)_minmax(0,1fr)_4.5rem] @2xl/health:gap-x-4"
          >
            <div ref={place} className="relative @2xl/health:col-start-2">
              <span
                ref={lightOnMove}
                role="slider"
                tabIndex={0}
                aria-label={labels.day}
                aria-valuemin={0}
                aria-valuemax={days - 1}
                aria-valuenow={at}
                aria-valuetext={`${long(at)}. ${found.map((one) => `${one.service.name}, ${lengthOf(one)}`).join(". ") || labels.quiet}`}
                onKeyDown={(event) => {
                  const next = { Home: 0, End: days - 1, PageUp: later, PageDown: earlier }[event.key]
                  const by = wayOf(event)
                  if (next === undefined && !by && !event.key.startsWith("Page")) return
                  event.preventDefault()
                  go(next ?? (by ? at + by : undefined))
                }}
                style={lies}
                className={cn(
                  "nacre pointer-events-auto absolute inset-y-(--plate-inset) w-[calc(2*max(0.625rem,var(--day)*0.5+0.25rem))] cursor-ew-resize rounded-[min(0.625rem,var(--radius))] bg-plate shadow-raised outline-hidden transition-[inset-inline-start,box-shadow] duration-200 ease-out focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
                  "@max-2xl/health:bg-transparent @max-2xl/health:shadow-none",
                  isPulled && "shadow-lifted duration-75",
                )}
                data-field=""
              />
            </div>
          </div>
          {services.map((service, index) => {
            const { out, slow, share, known } = health[index]!
            return (
              <div key={service.id} className={cn(row, "pointer-events-none @max-2xl/health:py-2")}>
                <span className="min-w-0 @max-2xl/health:flex @max-2xl/health:flex-wrap @max-2xl/health:items-baseline @max-2xl/health:gap-x-2">
                  <span className="block truncate font-medium">{service.name}</span>
                  <RollingNumber
                    data-trouble={service.isTrouble ? "" : undefined}
                    className="block truncate text-xs text-muted-foreground transition-colors duration-200 data-trouble:text-warning motion-reduce:transition-none"
                  >
                    {service.now}
                  </RollingNumber>
                </span>
                <span
                  aria-hidden="true"
                  data-field=""
                  className={cn(
                    "pointer-events-auto relative flex h-9 items-end py-1 gap-px @2xl/health:h-full @2xl/health:py-2",
                    field,
                  )}
                >
                  {/* On a phone the names stand between the days, so there the plate lies in each row by itself. */}
                  <span
                    style={lies}
                    className="absolute inset-y-0 -z-1 w-[calc(2*max(0.625rem,var(--day)*0.5+0.25rem))] rounded-[min(0.625rem,var(--radius))] bg-plate shadow-raised transition-[inset-inline-start] duration-200 ease-out motion-reduce:transition-none @2xl/health:hidden"
                  />
                  {out.map((minutes, day) => {
                    const all = minutes + slow[day]!
                    return (
                      <span key={day} className="flex h-full flex-1 flex-col justify-end">
                        {all > 0 ? (
                          <span
                            // Half an hour beside half a day would not be seen. The root brings them closer.
                            style={{ height: `${Math.max(30, Math.sqrt(all / most) * 100)}%` }}
                            data-on={day === at ? "" : undefined}
                            className="flex w-full flex-col overflow-hidden rounded-[3px] bg-foreground/22 transition-colors duration-200 data-on:bg-foreground/35 motion-reduce:transition-none"
                          >
                            <span
                              style={{ height: `${(minutes / all) * 100}%` }}
                              className="mt-auto block w-full bg-foreground"
                            />
                          </span>
                        ) : (
                          <span
                            className={cn(
                              "mx-auto size-[min(100%,3px)] rounded-full bg-foreground/22",
                              day < known && "opacity-0",
                            )}
                          />
                        )}
                      </span>
                    )
                  })}
                </span>
                <RollingNumber className="text-end">
                  {share === undefined
                    ? "–"
                    : share.toLocaleString(locale, { style: "percent", maximumFractionDigits: 2 })}
                </RollingNumber>
              </div>
            )
          })}
        </div>
        <div
          aria-hidden="true"
          className="mt-1.5 grid gap-x-4 px-3 text-xs text-muted-foreground @2xl/health:grid-cols-[minmax(0,12rem)_minmax(0,1fr)_4.5rem]"
        >
          <div className="relative h-4 @2xl/health:col-start-2">
            {months.map((day) => (
              <span
                key={day}
                style={{ insetInlineStart: `${(day / days) * 100}%` }}
                className="absolute whitespace-nowrap"
              >
                {sayDay(dayOf(first + day), locale, { month: "long" })}
              </span>
            ))}
          </div>
        </div>
        <p className="mt-1 flex flex-wrap justify-between gap-x-4 px-3 text-xs text-muted-foreground">
          <span>{labels.marks}</span>
          <span>{labels.worked(days)}</span>
        </p>
      </div>
      <div
        style={{ minHeight: `calc(var(--control-height) + 0.75rem + ${room} * (var(--row-height) + 0.5rem))` }}
        className="ps-3"
      >
        <div className="flex min-h-(--control-height) items-center justify-between gap-3">
          <RollingNumber className="min-w-0 text-base font-medium text-pretty">{long(at)}</RollingNumber>
          <span className="flex shrink-0 gap-1">
            <Button
              variant="secondary"
              size="icon"
              aria-label={labels.before}
              title={labels.before}
              disabled={earlier === undefined}
              onClick={() => go(earlier)}
            >
              <ChevronLeftIcon className="rtl:rotate-180" />
            </Button>
            <Button
              variant="secondary"
              size="icon"
              aria-label={labels.after}
              title={labels.after}
              disabled={later === undefined}
              onClick={() => go(later)}
            >
              <ChevronRightIcon className="rtl:rotate-180" />
            </Button>
          </span>
        </div>
        <ul className="mt-2">
          {found.length === 0 && (
            <li className="flex min-h-[calc(var(--row-height)+0.5rem)] items-center text-muted-foreground transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
              {labels.quiet}
            </li>
          )}
          {found.map((one) => (
            <li
              key={`${one.service.id} ${one.event.id}`}
              className="grid min-h-[calc(var(--row-height)+0.5rem)] grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-6 pe-3 pb-2 transition-opacity duration-300 @2xl/health:grid-cols-[minmax(0,12rem)_minmax(0,1fr)_auto] motion-reduce:transition-none starting:opacity-0"
            >
              <span className="min-w-0 font-medium text-pretty">{one.service.name}</span>
              <span className="min-w-0 text-pretty @max-2xl/health:order-1 @max-2xl/health:pt-0.5">
                {one.event.why}
              </span>
              <span className="text-end @max-2xl/health:row-span-2">
                <RollingNumber className="block">{lengthOf(one)}</RollingNumber>
                <RollingNumber className="block text-xs text-muted-foreground">
                  {one.event.to
                    ? sayRange(((one.from % 1440) + 1440) % 1440, ((one.to % 1440) + 1440) % 1440, locale)
                    : labels.since(sayTime(((one.from % 1440) + 1440) % 1440, locale))}
                </RollingNumber>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export { type HealthEvent, type HealthService, ServiceHealth, type ServiceHealthLabels, type ServiceHealthProps }
