"use client"

import * as React from "react"
import { cn } from "cn"

import { along, clamp } from "@/registry/sedef/lib/draw"
import { ChevronLeftIcon, ChevronRightIcon } from "@/registry/sedef/lib/icons"
import { useInSight } from "@/registry/sedef/lib/in-sight"
import { smoothText } from "@/registry/sedef/lib/motion"
import { plateCorner } from "@/registry/sedef/lib/plate"
import { wayOf } from "@/registry/sedef/lib/rove"
import { addDays, countOf, sayDay, sayNumber, startOfWeek, wallOf } from "@/registry/sedef/lib/time"
import { useNow } from "@/registry/sedef/lib/use-now"
import { Button } from "@/registry/sedef/ui/button"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

/** Two days, such as "2026-10-01" and "2026-12-31". Both belong to it. */
interface DayRange {
  from: string
  to: string
}
interface DateRangeLabels {
  /** The range in words, such as "1 Oct 2026 to 31 Dec 2026". */
  range: (from: string, to: string) => string
  /** Such as "92 days". */
  days: (count: string, days: number) => string
  /** Such as "Last 30 days". */
  lastDays: (count: string) => string
  thisMonth: string
  /** Such as "Q3, fiscal 2027". A fiscal year has the name of the year in which it ends. */
  quarter: (quarter: number, year: string) => string
  /** Such as "Fiscal 2027 so far". */
  yearSoFar: (year: string) => string
  /** Such as "Fiscal 2026". */
  year: (year: string) => string
  /** Names the list of periods for screen readers. */
  choices: string
  earlier: string
  later: string
  /** Names the plate on the strip, such as "Move the whole range". */
  move: string
}
interface DateRangeProps extends Omit<React.ComponentProps<"div">, "children"> {
  value: DayRange
  onValueChange: (range: DayRange) => void
  /** The first and the last day that can be chosen. */
  min?: string
  max?: string
  /** The month in which the fiscal year begins, from 1. */
  yearStart?: number
  /** Periods of the app, such as a season. They stand below the usual ones. */
  choices?: { name: string; range: DayRange }[]
  /** The first day of a week. 0 is Sunday. */
  firstDay?: number
  /** The day it is, such as "2026-12-28". Without it, the clock of the reader says so. */
  today?: string
  locale: string
  labels: DateRangeLabels
}

/** The first day of the month that is so many months later. */
const monthOf = (date: string, by = 0) => {
  const at = new Date(`${date.slice(0, 7)}-01T00:00:00Z`)
  at.setUTCMonth(at.getUTCMonth() + by)
  return at.toISOString().slice(0, 10)
}
const endOf = (date: string) => addDays(monthOf(date, 1), -1)
const isWhole = ({ from, to }: DayRange) => from.endsWith("-01") && to === endOf(to)
const isSame = (month: string, date: string) => month.slice(0, 7) === date.slice(0, 7)
/** The corner of a stretch of days, parallel to the bed around it. */
const corner = {
  "rounded-ss-[calc(var(--radius)*0.7)]": -7,
  "rounded-se-[calc(var(--radius)*0.7)]": -7,
  "rounded-es-[calc(var(--radius)*0.7)]": 7,
  "rounded-ee-[calc(var(--radius)*0.7)]": 7,
}

/** A stretch of days. It is one plate: pull an end, or take it by its middle and move all of it. It knows the quarters of the year that the company counts by. */
function DateRange({
  className,
  value,
  onValueChange,
  min = "0001-01-01",
  max = "9999-12-31",
  yearStart = 1,
  choices = [],
  firstDay = 1,
  today: given,
  locale,
  labels,
  ...props
}: DateRangeProps) {
  const clock = useNow(given ? undefined : 6e4)
  // A server does not know the day of the reader.
  const today = given ?? (clock === undefined ? value.to : wallOf(clock).slice(0, 10))
  const root = React.useRef<HTMLDivElement>(null)
  const strip = React.useRef<HTMLDivElement>(null)
  /** The first of the two months in sight. */
  const [view, setView] = React.useState(monthOf(value.to, -1))
  const pull = React.useRef<{
    grip: "from" | "to" | "all"
    at: number
    range: DayRange
    hasMoved: boolean
    isNew: boolean
  }>(undefined)
  const [isPulled, setPulled] = React.useState(false)
  /** One press has chosen a day, and the next one chooses the other end. */
  const [anchor, setAnchor] = React.useState<string>()
  const list = useInSight<HTMLDivElement>("[aria-pressed=true]", `${value.from} ${value.to}`)
  const [cursor, setCursor] = React.useState<string>()
  /** The day that gets the focus once its month is there. */
  const next = React.useRef<string>(undefined)

  const say = (date: string, options: Intl.DateTimeFormatOptions) => sayDay(date, locale, options)
  const brief = (date: string) => say(date, { day: "numeric", month: "short", year: "numeric" })
  /** One day alone is only a day. */
  const words = value.from === value.to ? brief(value.from) : labels.range(brief(value.from), brief(value.to))
  const limit = (date: string) => (date < min ? min : date > max ? max : date)
  const put = (from: string, to: string) => {
    const [a, b] = [limit(from), limit(to)]
    const range = a <= b ? { from: a, to: b } : { from: b, to: a }
    if (range.from !== value.from || range.to !== value.to) onValueChange(range)
  }
  const choose = (range: DayRange) => {
    setAnchor(undefined)
    put(range.from, range.to)
    setView(monthOf(limit(range.to), -1))
  }

  // Somebody else may have chosen a range that is not in sight.
  React.useEffect(() => {
    if (!isPulled && (value.to < view || value.from >= monthOf(view, 2))) setView(monthOf(value.to, -1))
  }, [value.from, value.to]) // eslint-disable-line react-hooks/exhaustive-deps
  React.useLayoutEffect(() => {
    if (next.current) root.current!.querySelector<HTMLElement>(`[data-day="${next.current}"]`)?.focus()
    next.current = undefined
  }, [view])

  const dayAt = (event: React.PointerEvent) =>
    document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-day]")?.dataset.day
  const down = (event: React.PointerEvent<HTMLElement>) => {
    const at = dayAt(event)
    if (!at || event.button !== 0 || at < min || at > max) return
    const grip =
      anchor !== undefined
        ? undefined
        : at === value.from
          ? "from"
          : at === value.to
            ? "to"
            : at > value.from && at < value.to
              ? "all"
              : undefined
    const start = anchor ?? at
    pull.current = {
      grip: grip ?? "to",
      at: countOf(at),
      range: grip ? value : { from: start, to: start },
      hasMoved: false,
      isNew: !grip && anchor === undefined,
    }
    if (!grip) put(start, at)
    setAnchor(undefined)
    setCursor(at)
    event.currentTarget.setPointerCapture(event.pointerId)
    setPulled(true)
  }
  const move = (event: React.PointerEvent) => {
    const held = pull.current
    const at = held && dayAt(event)
    if (!held || !at) return
    const { from, to } = held.range
    const by = countOf(at) - held.at
    if (by !== 0) held.hasMoved = true
    if (!held.hasMoved) return
    if (held.grip === "from") return put(at, to)
    if (held.grip === "to") return put(from, at)
    const whole = clamp(by, countOf(min) - countOf(from), countOf(max) - countOf(to))
    put(addDays(from, whole), addDays(to, whole))
  }
  const up = (event: React.PointerEvent) => {
    const held = pull.current
    if (!held) return
    pull.current = undefined
    setPulled(false)
    const at = dayAt(event)
    if (held.hasMoved || !at || event.type === "pointercancel") return
    // A press inside, without a pull, begins a new range there.
    if (held.grip === "all") put(at, at)
    if (held.grip === "all" || held.isNew) setAnchor(at)
  }

  const go = (to: string) => {
    const date = limit(to)
    setCursor(date)
    const cell = root.current!.querySelector<HTMLElement>(`[data-day="${date}"]`)
    // Of two months, the first one is hidden where there is room for only one.
    if (cell && cell.offsetParent) return cell.focus()
    const hasTwo = root.current!.querySelector<HTMLElement>("[role=grid]")!.offsetParent !== null
    next.current = date
    setView(monthOf(date, hasTwo && date < view ? 0 : -1))
  }
  const onKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    const date = event.currentTarget.dataset.day!
    const inWeek = countOf(date) - countOf(startOfWeek(date, firstDay))
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      put(anchor ?? date, date)
      return setAnchor(anchor === undefined ? date : undefined)
    }
    const sameDay = (by: number) => {
      const month = monthOf(date, by)
      const end = endOf(month)
      return `${month.slice(0, 8)}${date.slice(8) > end.slice(8) ? end.slice(8) : date.slice(8)}`
    }
    const ways: Record<string, () => string> = {
      ArrowDown: () => addDays(date, 7),
      ArrowUp: () => addDays(date, -7),
      ArrowLeft: () => addDays(date, wayOf(event)),
      ArrowRight: () => addDays(date, wayOf(event)),
      Home: () => addDays(date, -inWeek),
      End: () => addDays(date, 6 - inWeek),
      PageDown: () => sameDay(1),
      PageUp: () => sameDay(-1),
    }
    const to = ways[event.key]?.()
    if (!to) return
    event.preventDefault()
    if (event.shiftKey) {
      setAnchor(undefined)
      if (date === value.to) put(value.from, to)
      else if (date === value.from) put(to, value.to)
      else put(date, to)
    }
    go(to)
  }

  const fiscal = (date: string) => {
    const [year, month] = [Number(date.slice(0, 4)), Number(date.slice(5, 7))]
    const since = (month - yearStart + 12) % 12
    return { quarter: Math.floor(since / 3), year: yearStart > 1 && month >= yearStart ? year + 1 : year, since }
  }
  const now = fiscal(today)
  const quarterStart = monthOf(today, -(now.since % 3))
  const yearFrom = monthOf(today, -now.since)
  const nameOf = (year: number) => new Intl.NumberFormat(locale, { useGrouping: false }).format(year)
  const quarter = (by: number) => {
    const from = monthOf(quarterStart, by * 3)
    const { quarter: at, year } = fiscal(from)
    return { name: labels.quarter(at + 1, nameOf(year)), range: { from, to: endOf(monthOf(from, 2)) } }
  }
  const periods = [
    { name: labels.lastDays(sayNumber(30, locale)), range: { from: addDays(today, -29), to: today } },
    { name: labels.thisMonth, range: { from: monthOf(today), to: endOf(today) } },
    quarter(0),
    quarter(-1),
    { name: labels.yearSoFar(nameOf(now.year)), range: { from: yearFrom, to: today } },
    { name: labels.year(nameOf(now.year - 1)), range: { from: monthOf(yearFrom, -12), to: addDays(yearFrom, -1) } },
    ...choices,
  ]
    .filter(({ range }) => range.from <= max && range.to >= min)
    .map(({ name, range }) => ({ name, range: { from: limit(range.from), to: limit(range.to) } }))
  const known = periods.find(({ range }) => range.from === value.from && range.to === value.to)
  const days = countOf(value.to) - countOf(value.from) + 1

  /* The strip: about two years in months, and more when the range is somewhere else. */
  const earliest = (...all: string[]) => all.reduce((a, b) => (a < b ? a : b))
  const latest = (...all: string[]) => all.reduce((a, b) => (a > b ? a : b))
  const first = latest(monthOf(min), earliest(monthOf(today, -17), monthOf(value.from, -1)))
  const end = earliest(max < "9999" ? monthOf(max, 1) : max, latest(monthOf(today, 7), monthOf(value.to, 2)))
  const total = countOf(end) - countOf(first)
  const share = (date: string) => ((countOf(date) - countOf(first)) / total) * 100
  const shift = (range: DayRange, months: number): DayRange => ({
    from: monthOf(range.from, months),
    to: endOf(monthOf(range.to, months)),
  })
  const slide = (event: React.PointerEvent<HTMLElement>) => {
    if (event.button !== 0) return
    const read = (x: number) => Math.round(along(strip.current!, x) * total)
    const [start, range, element] = [read(event.clientX), value, event.currentTarget]
    element.setPointerCapture(event.pointerId)
    setPulled(true)
    const to = (one: PointerEvent) => {
      const by = clamp(
        read(one.clientX) - start,
        countOf(first) - countOf(range.from),
        countOf(end) - 1 - countOf(range.to),
      )
      // Whole months stay whole.
      choose(
        isWhole(range)
          ? shift(range, Math.round(by / 30.4))
          : { from: addDays(range.from, by), to: addDays(range.to, by) },
      )
    }
    const listeners = new AbortController()
    const stop = () => {
      listeners.abort()
      setPulled(false)
    }
    element.addEventListener("pointermove", to, listeners)
    element.addEventListener("pointerup", stop, listeners)
    element.addEventListener("pointercancel", stop, listeners)
  }
  const quarters: string[] = []
  for (let at = monthOf(first, (3 - (fiscal(first).since % 3)) % 3); at < end; at = monthOf(at, 3)) quarters.push(at)
  const every = Math.ceil(quarters.length / 8)

  const week = Array.from({ length: 7 }, (_, at) => addDays(startOfWeek(today, firstDay), at))
  // Some languages have no short names for the days, only letters.
  const isShort = week.every((date) => say(date, { weekday: "short" }).length < 5)
  const calendar = (month: string, isFirst: boolean) => {
    const start = startOfWeek(month, firstDay)
    const isOn = (date: string) => isSame(month, date) && date >= value.from && date <= value.to
    const stop = [cursor, value.to, value.from, today, month].find((date) => date && isSame(month, date))
    const name = say(month, { month: "long", year: "numeric" })
    return (
      <div className={cn("min-w-0 flex-1", isFirst && "@max-2xl/range:hidden")}>
        <p aria-hidden="true" className="flex h-(--control-height) items-center justify-center font-medium">
          <RollingNumber>{name}</RollingNumber>
        </p>
        <div role="grid" aria-label={name} aria-multiselectable="true">
          <div role="row" className="grid grid-cols-7 text-center text-xs text-muted-foreground">
            {week.map((date) => (
              <span
                key={date}
                role="columnheader"
                aria-label={say(date, { weekday: "long" })}
                className="overflow-hidden py-1.5"
              >
                {say(date, { weekday: isShort ? "short" : "narrow" })}
              </span>
            ))}
          </div>
          <div
            key={month}
            role="rowgroup"
            className="transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0"
          >
            {Array.from({ length: 6 }, (_, row) => {
              const dates = Array.from({ length: 7 }, (_, at) => addDays(start, row * 7 + at))
              const covered = dates.filter(isOn)
              const at = covered.length ? dates.indexOf(covered[0]!) : 0
              return (
                <div
                  key={row}
                  role="row"
                  // The sixth week is often empty, and only keeps its place.
                  aria-hidden={!dates.some((date) => isSame(month, date)) || undefined}
                  className="relative isolate grid h-(--control-height) grid-cols-7"
                >
                  <span
                    aria-hidden="true"
                    style={{
                      insetInlineStart: `${(at / 7) * 100}%`,
                      insetInlineEnd: `${((7 - at - covered.length) / 7) * 100}%`,
                    }}
                    className={cn(
                      "absolute inset-y-0 -z-1 bg-plate [transition:inset-inline-start_200ms_ease-out,inset-inline-end_200ms_ease-out,opacity_200ms,border-radius_200ms] motion-reduce:[transition:none]",
                      isPulled && "[transition-duration:80ms]",
                      !covered.length && "opacity-0",
                      // The weeks are one shape. It is round where nothing goes on.
                      covered.length > 0 &&
                        Object.entries(corner)
                          .filter(([, by], index) => !isOn(addDays(index % 2 ? covered.at(-1)! : covered[0]!, by)))
                          .map(([name]) => name),
                    )}
                  />
                  {dates.map((date) => {
                    if (!isSame(month, date)) return <span key={date} role="gridcell" aria-hidden="true" />
                    const isOut = date < min || date > max
                    const isEnd = date === value.from || date === value.to
                    return (
                      <span
                        key={date}
                        role="gridcell"
                        data-day={date}
                        tabIndex={date === stop ? 0 : -1}
                        aria-label={say(date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                        aria-selected={isOn(date)}
                        aria-disabled={isOut || undefined}
                        aria-current={date === today ? "date" : undefined}
                        onKeyDown={onKeyDown}
                        onFocus={() => setCursor(date)}
                        className={cn(
                          "grid cursor-default place-items-center rounded-md transition-colors duration-200 outline-hidden select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset motion-reduce:transition-none",
                          !isOn(date) && "text-muted-foreground",
                          isOn(date) && (isEnd ? "cursor-ew-resize font-medium" : "cursor-grab"),
                          isPulled && "cursor-grabbing",
                          isOut && "cursor-not-allowed opacity-45",
                        )}
                      >
                        <span
                          className={cn(date === today && "font-semibold text-foreground underline underline-offset-4")}
                        >
                          {sayNumber(Number(date.slice(8)), locale)}
                        </span>
                      </span>
                    )
                  })}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    )
  }
  const turn = (by: number) => ({
    variant: "ghost" as const,
    size: "icon" as const,
    "aria-label": by < 0 ? labels.earlier : labels.later,
    disabled: by < 0 ? view <= monthOf(min, -1) : monthOf(view, 1) >= monthOf(max),
    // A press on it is not a press on the days behind it.
    onPointerDown: (event: React.PointerEvent) => event.stopPropagation(),
    onClick: () => setView(monthOf(view, by)),
  })
  const place = "absolute top-[calc(var(--plate-inset)*2)] z-1"
  return (
    <div
      ref={root}
      data-slot="date-range"
      className={cn("@container/range flex min-w-0 flex-col gap-(--space-stack) text-sm", className)}
      {...props}
    >
      <div aria-live="polite" className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <RollingNumber className="text-lg font-medium tracking-tight">{words}</RollingNumber>
        <RollingNumber className="text-muted-foreground">
          {[labels.days(sayNumber(days, locale), days), known?.name].filter(Boolean).join(", ")}
        </RollingNumber>
      </div>
      <div className="grid gap-(--space-stack) @2xl/range:grid-cols-[11rem_minmax(0,1fr)]">
        <div
          ref={list}
          role="group"
          aria-label={labels.choices}
          className="-my-1 -ms-1 flex gap-0.5 overflow-x-auto p-1 [scrollbar-width:none] @2xl/range:flex-col"
        >
          {periods.map((period) => (
            <button
              key={period.name}
              type="button"
              aria-pressed={known === period}
              onClick={() => choose(period.range)}
              className="flex min-h-(--control-height) shrink-0 cursor-default items-center rounded-lg px-3 text-start whitespace-nowrap text-muted-foreground @2xl/range:py-1.5 @2xl/range:leading-tight @2xl/range:whitespace-normal transition-colors duration-200 outline-hidden select-none hover:bg-bed hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none aria-pressed:font-medium aria-pressed:text-foreground"
            >
              <span className="grid min-w-0 wrap-anywhere *:col-start-1 *:row-start-1">
                <span ref={smoothText} title={period.name} className="tabular-nums">
                  {period.name}
                </span>
                {/* The same words, as strong as when they are chosen, so that they already have their room. */}
                <span
                  aria-hidden="true"
                  data-name={period.name}
                  className="invisible font-medium after:tabular-nums after:content-[attr(data-name)]"
                />
              </span>
            </button>
          ))}
        </div>
        <div
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          className="relative flex min-w-0 touch-none gap-(--space-stack) rounded-2xl bg-bed p-[calc(var(--plate-inset)*2)]"
        >
          <Button {...turn(-1)} className={cn(place, "start-[calc(var(--plate-inset)*2)]")}>
            <ChevronLeftIcon className="rtl:rotate-180" />
          </Button>
          <Button {...turn(1)} className={cn(place, "end-[calc(var(--plate-inset)*2)]")}>
            <ChevronRightIcon className="rtl:rotate-180" />
          </Button>
          {calendar(view, true)}
          {calendar(monthOf(view, 1), false)}
        </div>
      </div>
      <div>
        <div ref={strip} className="relative isolate h-(--control-height-sm) overflow-hidden rounded-lg bg-bed">
          <span
            role="slider"
            tabIndex={0}
            aria-label={labels.move}
            aria-valuemin={countOf(first)}
            aria-valuemax={countOf(end) - 1}
            aria-valuenow={countOf(value.from)}
            aria-valuetext={words}
            onPointerDown={slide}
            onKeyDown={(event) => {
              const by = wayOf(event)
              if (!by) return
              event.preventDefault()
              const moved = isWhole(value)
                ? shift(value, by)
                : { from: addDays(value.from, by), to: addDays(value.to, by) }
              if (moved.from >= min && moved.to <= max) choose(moved)
            }}
            style={{
              insetInlineStart: `max(3px, ${share(value.from)}%)`,
              insetInlineEnd: `max(3px, ${100 - share(addDays(value.to, 1))}%)`,
            }}
            className={cn(
              "absolute inset-y-[3px] min-w-2 cursor-grab touch-none bg-plate shadow-raised outline-hidden [transition:inset-inline-start_200ms_ease-out,inset-inline-end_200ms_ease-out] focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing motion-reduce:[transition:none]",
              isPulled && "[transition-duration:80ms]",
              plateCorner,
            )}
          />
        </div>
        <div aria-hidden="true" className="relative mt-1 h-4 overflow-hidden text-xs text-muted-foreground">
          {quarters
            .filter((date, index) => index % every === 0 && share(date) < 94)
            .map((date, index) => (
              <span
                key={date}
                style={{ insetInlineStart: `${share(date)}%` }}
                className={cn("absolute whitespace-nowrap", index % 2 && "@max-2xl/range:hidden")}
              >
                {say(date, { month: "short", year: "2-digit" })}
              </span>
            ))}
        </div>
      </div>
    </div>
  )
}

export { DateRange, type DateRangeLabels, type DateRangeProps, type DayRange }
