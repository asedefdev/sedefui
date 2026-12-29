"use client"

import * as React from "react"
import { cn } from "cn"

import { sayDays } from "@/registry/sedef/lib/day-range"
import { clamp } from "@/registry/sedef/lib/draw"
import { inkOf, inkStyle } from "@/registry/sedef/lib/ink"
import { countOf as monthCount, dateOf, monthOf } from "@/registry/sedef/lib/months"
import { passLight } from "@/registry/sedef/lib/motion"
import { addDays, clean, countOf, dates, dayOf, sayDay, startOfWeek, weekdayOf } from "@/registry/sedef/lib/time"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

/** Some days in a row. The last one belongs to it. */
interface DayRange {
  from: string
  to: string
}
interface YearDaysLabels {
  /** The button that takes all twelve months, such as "Year". */
  all: string
  /** What is counted, such as "invoices". Leave it out for money. */
  unit?: string
  /** Names a month for a screen reader and as a hint, such as "Take March 2026". */
  take: (name: string) => string
  /** The day with the most, such as "The heaviest day was Friday 13 March with 412." */
  heaviest: (day: { day: string; value: string }) => string
  /** Such as "16% of the year, 2.6 times an average working day". */
  share: (of: { share: string; times: string }) => string
  /** Explains the low marks, such as "Weekend or holiday". */
  off: string
  /** Explains the darkest ink, such as "412 on one day". */
  most: (count: string) => string
}
interface YearDaysProps extends Omit<React.ComponentProps<"figure">, "children"> {
  /** What is counted, such as "Invoices that arrived". */
  label: string
  /** The first of the twelve months, such as "2026-01", or "2026-04" for a year that begins in April. */
  from: string
  /** The amounts by their day, such as "2026-03-13". Leave out what nobody knows yet. */
  values: Record<string, number>
  /** Holidays and other days on which nobody works, each with its name. */
  closed?: { day: string; name: string }[]
  /** The days of the week that are off, 0 for Sunday. Saturday and Sunday by default. */
  daysOff?: number[]
  /** The day that weeks begin with, 0 for Sunday. */
  firstDay?: number
  format: (value: number) => string
  locale: string
  labels: YearDaysLabels
  /** The days under the plate. The whole year without it. */
  value?: DayRange
  onValueChange: (days: DayRange | undefined) => void
  /** New numbers are on their way. */
  pending?: boolean
}

/** Six weeks and a bit: so many places a month can need when every Monday stands under a Monday. */
const places = 37
const weekend = [0, 6]
const move =
  "[transition:inset-inline-start_260ms_cubic-bezier(0.2,0.8,0.2,1),inset-inline-end_260ms_cubic-bezier(0.2,0.8,0.2,1),top_260ms_cubic-bezier(0.2,0.8,0.2,1),opacity_200ms] motion-reduce:[transition:none]"

/** Every day of a year at once. A row is a month, a mark is a day, and the darker the more. The plate takes a week, a month, or whatever it is pulled over. */
function YearDays({
  className,
  label,
  from,
  values,
  closed = [],
  daysOff = weekend,
  firstDay = 1,
  format,
  locale,
  labels,
  value,
  onValueChange,
  pending = false,
  ...props
}: YearDaysProps) {
  const body = React.useRef<HTMLDivElement>(null)
  /** While the plate is pulled: where it began, and what was taken before. */
  const [pull, setPull] = React.useState<{ anchor: string; before?: DayRange }>()
  const id = React.useId()

  const months = Array.from({ length: 12 }, (_, index) => {
    const count = monthCount(from) + index
    const first = `${monthOf(count)}-01`
    const many = countOf(`${monthOf(count + 1)}-01`) - countOf(first)
    return {
      first,
      last: addDays(first, many - 1),
      many,
      /** Empty places before the first day, so that weekends lie under each other. */
      skip: (weekdayOf(countOf(first)) - firstDay + 7) % 7,
      date: dateOf(count),
    }
  })
  const year: DayRange = { from: months[0]!.first, to: months[11]!.last }
  const taken = value ?? year
  const names = new Map(closed.map(({ day, name }) => [day, name]))
  const isOff = (day: string) => daysOff.includes(weekdayOf(countOf(day))) || names.has(day)

  const within = (range: DayRange) =>
    Object.entries(values).filter(([day]) => day >= range.from && day <= range.to && day >= year.from && day <= year.to)
  const all = within(year)
  const some = within(taken)
  const add = (list: [string, number][]) => list.reduce((sum, [, one]) => sum + one, 0)
  const [total, sum] = [add(all), add(some)]
  const top = (list: [string, number][]) =>
    list.reduce<[string, number] | undefined>((best, one) => (best && best[1] >= one[1] ? best : one), undefined)
  const most = top(all)?.[1] ?? 0
  const heaviest = top(some)
  /** How much came on a day on which somebody worked. */
  const usual = (list: [string, number][]) => add(list) / (list.filter(([day]) => !isOff(day)).length || 1)
  const times = total ? usual(some) / usual(all) : 0

  const long = { weekday: "long", day: "numeric", month: "long" } as const
  const monthName = (date: Date) => clean(dates(locale, { month: "long", year: "numeric" }).format(date))
  const month = months.find(({ first, last }) => first === taken.from && last === taken.to)
  const words = !value
    ? clean(dates(locale, { month: "long", year: "numeric" }).formatRange(months[0]!.date, months[11]!.date))
    : month
      ? monthName(month.date)
      : taken.from === taken.to
        ? [sayDay(taken.from, locale, long), names.get(taken.from)].filter(Boolean).join(", ")
        : sayDays(taken.from, taken.to, locale)

  const key = `${taken.from} ${taken.to}`
  const lit = React.useRef(key)
  React.useEffect(() => {
    if (lit.current === key || pull) return
    lit.current = key
    for (const plate of body.current!.querySelectorAll<HTMLElement>("[data-lies]")) passLight(plate)
  }, [key, pull])

  const keep = (day: string) => (day < year.from ? year.from : day > year.to ? year.to : day)
  const weekOf = (day: string): DayRange => {
    const start = startOfWeek(day, firstDay)
    return { from: keep(start), to: keep(addDays(start, 6)) }
  }
  const isSame = (range: DayRange) => value?.from === range.from && value.to === range.to
  const at = (event: React.PointerEvent) => {
    const { left, right, top, width, height } = body.current!.getBoundingClientRect()
    const isRight = getComputedStyle(body.current!).direction === "rtl"
    const row = months[clamp(Math.floor(((event.clientY - top) / height) * 12), 0, 11)]!
    const place = Math.floor(((isRight ? right - event.clientX : event.clientX - left) / width) * places)
    return addDays(row.first, clamp(place - row.skip, 0, row.many - 1))
  }
  const walk = (event: React.KeyboardEvent) => {
    const ahead = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1
    const side = { ArrowRight: ahead, ArrowLeft: -ahead }[event.key]
    const down = { ArrowDown: 1, ArrowUp: -1 }[event.key]
    if (event.key === "Escape" && value) onValueChange(undefined)
    else if (side && event.shiftKey) {
      const to = keep(addDays(taken.to, side))
      onValueChange({ from: taken.from, to: to < taken.from ? taken.from : to })
    } else if (side) {
      const isDay = value && taken.from === taken.to
      const day = value ? keep(addDays(side > 0 ? taken.to : taken.from, side)) : year.from
      onValueChange(isDay ? { from: day, to: day } : weekOf(day))
    } else if (down) {
      const now = months.findIndex(({ first, last }) => taken.from >= first && taken.from <= last)
      const next = months[value ? clamp(now + down, 0, 11) : 0]!
      onValueChange({ from: next.first, to: next.last })
    } else return
    event.preventDefault()
  }

  /* The plate of each month that has days in it. One that is not needed waits, unseen, where the last one lies. */
  const rows = months.flatMap(({ first, last, many, skip }, row) => {
    if (!value || taken.to < first || taken.from > last) return []
    const start = Math.max(0, countOf(taken.from) - countOf(first))
    const end = Math.min(many - 1, countOf(taken.to) - countOf(first))
    return [{ row, start: skip + start, end: skip + end }]
  })
  const [rest, setRest] = React.useState(rows.at(-1))
  const final = rows.at(-1)
  React.useEffect(() => {
    if (final) setRest(final)
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- key says where it lies, and the rest follows from it.
  }, [key])
  const header =
    "cursor-default rounded-md text-muted-foreground transition duration-200 outline-hidden hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-in:font-medium data-in:text-foreground motion-reduce:transition-none"
  const letters = Array.from({ length: places }, (_, index) => (firstDay + index) % 7)
  const row = "h-10 @2xl/year:h-7"
  return (
    <figure
      data-slot="year-days"
      aria-label={label}
      aria-busy={pending || undefined}
      className={cn("@container/year flex min-w-0 flex-col gap-(--space-stack) text-sm", className)}
      {...props}
    >
      <figcaption className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
        <span className="min-w-0">
          <RollingNumber className="block text-muted-foreground">{words}</RollingNumber>
          <span className="flex items-baseline gap-2">
            <RollingNumber className="text-3xl font-medium tracking-tight">{format(sum)}</RollingNumber>
            <span className="text-muted-foreground">{labels.unit}</span>
          </span>
        </span>
        <span className="min-h-[2lh] text-pretty text-muted-foreground @2xl/year:text-end">
          <RollingNumber className="block">
            {heaviest && labels.heaviest({ day: sayDay(heaviest[0], locale, long), value: format(heaviest[1]) })}
          </RollingNumber>
          <RollingNumber className="block">
            {value &&
              labels.share({
                share: (total ? sum / total : 0).toLocaleString(locale, { style: "percent" }),
                times: times.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
              })}
          </RollingNumber>
        </span>
        <span aria-live="polite" className="sr-only">
          {pull ? "" : `${words}, ${format(sum)} ${labels.unit ?? ""}`}
        </span>
      </figcaption>
      <div className="relative isolate grid grid-cols-[auto_minmax(0,1fr)] gap-x-2 rounded-2xl bg-bed p-2 pe-3 @2xl/year:grid-cols-[auto_minmax(0,1fr)_auto] @2xl/year:gap-x-3 @2xl/year:p-3 @2xl/year:pe-4">
        <span
          aria-hidden="true"
          data-busy={pending ? "" : undefined}
          className="nacre-wait absolute inset-0 -z-1 rounded-2xl [--nacre:calc(var(--nacre-on-plate)*0.5)]"
        />
        <button
          type="button"
          data-in={value ? undefined : ""}
          onClick={() => onValueChange(undefined)}
          className={cn(header, "h-10 px-1.5 text-start text-xs @2xl/year:h-7")}
        >
          {labels.all}
        </button>
        <div
          aria-hidden="true"
          style={{ gridTemplateColumns: `repeat(${places},minmax(0,1fr))` }}
          className="grid items-center text-center text-xs text-muted-foreground"
        >
          {letters.map((day, index) => (
            <span key={index} className="@max-2xl/year:invisible">
              {/* The first of January 1970 was a Thursday. */}
              {dates(locale, { weekday: "narrow" }).format((day + 3) * 864e5)}
            </span>
          ))}
        </div>
        <span className="@max-2xl/year:hidden" />
        <div className="flex flex-col">
          {months.map(({ first, last, date }) => (
            <button
              key={first}
              type="button"
              title={labels.take(monthName(date))}
              data-in={value && taken.from <= last && taken.to >= first ? "" : undefined}
              onClick={() => onValueChange(isSame({ from: first, to: last }) ? undefined : { from: first, to: last })}
              className={cn(header, row, "px-1.5 text-start text-xs")}
            >
              {clean(dates(locale, { month: "short" }).format(date))}
            </button>
          ))}
        </div>
        {/* A finger that goes up or down scrolls the page, one that goes sideways pulls the plate. */}
        <div
          ref={body}
          role="grid"
          tabIndex={0}
          aria-label={label}
          aria-multiselectable="true"
          aria-activedescendant={`${id}-${taken.from}`}
          onPointerDown={(event) => {
            if (event.button !== 0) return
            event.currentTarget.setPointerCapture(event.pointerId)
            const day = at(event)
            setPull({ anchor: event.shiftKey && value ? value.from : day, before: value })
            if (event.shiftKey && value)
              return onValueChange(day < value.from ? { from: day, to: value.from } : { from: value.from, to: day })
            const week = weekOf(day)
            onValueChange(isSame(week) ? { from: day, to: day } : week)
          }}
          onPointerMove={(event) => {
            if (!pull) return
            const day = at(event)
            const next = day < pull.anchor ? { from: day, to: pull.anchor } : { from: pull.anchor, to: day }
            // A press takes a week. Only a pull from one day to another takes just these days.
            if (day === pull.anchor && !isSame(next) && taken.from <= day && taken.to >= day) return
            if (!isSame(next)) onValueChange(next)
          }}
          onPointerUp={() => setPull(undefined)}
          onPointerCancel={() => {
            if (pull) onValueChange(pull.before)
            setPull(undefined)
          }}
          onKeyDown={walk}
          className={cn(
            "group/body relative isolate touch-pan-y outline-hidden transition-opacity duration-200 select-none motion-reduce:transition-none",
            pending && "opacity-45",
          )}
        >
          {months.map((_, index) => {
            const place = rows[index] ?? final ?? rest
            return (
              place && (
                <span
                  key={index}
                  aria-hidden="true"
                  data-lies={rows[index] ? "" : undefined}
                  style={{
                    top: `calc(${(place.row / 12) * 100}% + 1px)`,
                    height: `calc(${100 / 12}% - 2px)`,
                    insetInlineStart: `calc(${(place.start / places) * 100}% - 3px)`,
                    insetInlineEnd: `calc(${(1 - (place.end + 1) / places) * 100}% - 3px)`,
                  }}
                  className={cn(
                    "nacre absolute -z-1 rounded-[min(0.5rem,var(--radius))] bg-plate shadow-lifted group-focus-visible/body:ring-2 group-focus-visible/body:ring-ring",
                    move,
                    pull && "[transition-duration:90ms]",
                    !rows[index] && "opacity-0",
                  )}
                />
              )
            )
          })}
          {months.map(({ first, many, skip, date }) => (
            <div
              key={first}
              role="row"
              aria-label={monthName(date)}
              style={{ gridTemplateColumns: `repeat(${places},minmax(0,1fr))` }}
              className={cn("grid", row)}
            >
              {Array.from({ length: many }, (_, index) => {
                const day = dayOf(countOf(first) + index)
                const amount = values[day]
                const isQuiet = isOff(day)
                const said = [
                  sayDay(day, locale, long),
                  names.get(day),
                  amount === undefined ? "–" : `${format(amount)}${labels.unit ? ` ${labels.unit}` : ""}`,
                ]
                  .filter(Boolean)
                  .join(", ")
                return (
                  <span
                    key={day}
                    id={`${id}-${day}`}
                    role="gridcell"
                    aria-selected={!!value && day >= taken.from && day <= taken.to}
                    aria-label={said}
                    title={said}
                    style={index ? undefined : { gridColumnStart: skip + 1 }}
                    className="grid items-center px-[0.5px] py-1.5 @2xl/year:px-px @2xl/year:py-1"
                  >
                    <span
                      style={inkStyle(amount === undefined ? 4 : inkOf(most ? amount / most : 0, 9, 88).ink)}
                      className={cn(
                        "block rounded-[min(0.25rem,var(--radius))] bg-[color-mix(in_oklab,var(--foreground)_var(--ink),transparent)] transition-colors duration-300 motion-reduce:transition-none @max-2xl/year:rounded-[min(0.125rem,var(--radius))]",
                        isQuiet || amount === undefined ? "h-[36%]" : "h-full",
                      )}
                    />
                  </span>
                )
              })}
            </div>
          ))}
        </div>
        <div aria-hidden="true" className="flex flex-col text-end text-xs text-muted-foreground @max-2xl/year:hidden">
          {months.map(({ first, last }) => {
            const own = within({ from: first, to: last })
            return (
              <span key={first} className={cn("flex items-center justify-end", row)}>
                <RollingNumber
                  data-in={value && taken.from <= last && taken.to >= first ? "" : undefined}
                  className="transition-colors duration-200 data-in:font-medium data-in:text-foreground motion-reduce:transition-none"
                >
                  {own.length ? format(add(own)) : "–"}
                </RollingNumber>
              </span>
            )
          })}
        </div>
      </div>
      <div
        aria-hidden="true"
        className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-xs text-muted-foreground"
      >
        <span className="flex items-center gap-2">
          <span className="flex items-center gap-0.5">
            {[14, 5, 5].map((height, index) => (
              <span
                key={index}
                style={{ height, ...inkStyle(index ? 14 : 38) }}
                className="w-3 rounded-[min(0.1875rem,var(--radius))] bg-[color-mix(in_oklab,var(--foreground)_var(--ink),transparent)]"
              />
            ))}
          </span>
          {labels.off}
        </span>
        <span
          className={cn(
            "flex items-center gap-2 transition-opacity duration-200 motion-reduce:transition-none",
            !most && "opacity-0",
          )}
        >
          <span>{format(0)}</span>
          <span className="flex gap-0.5">
            {[0, 0.25, 0.5, 0.75, 1].map((share) => (
              <span
                key={share}
                style={inkStyle(inkOf(share, 9, 88).ink)}
                className="size-3.5 rounded-[min(0.25rem,var(--radius))] bg-[color-mix(in_oklab,var(--foreground)_var(--ink),transparent)]"
              />
            ))}
          </span>
          <RollingNumber>{labels.most(format(most))}</RollingNumber>
        </span>
      </div>
    </figure>
  )
}

export { YearDays, type DayRange, type YearDaysLabels, type YearDaysProps }
