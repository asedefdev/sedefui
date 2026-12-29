"use client"

import * as React from "react"
import { cn } from "cn"

import { along, clamp } from "@/registry/sedef/lib/draw"
import { lightOnMove } from "@/registry/sedef/lib/motion"
import { usePull } from "@/registry/sedef/lib/pull"
import { wayOf } from "@/registry/sedef/lib/rove"
import { addDays, minuteOf, sayDay, sayTime } from "@/registry/sedef/lib/time"
import {
  common,
  dayIn,
  eachDay,
  holds,
  instantOf,
  offsetOf,
  type Stretch,
  sunIn,
  wallIn,
  worksOn,
} from "@/registry/sedef/lib/zones"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

/** Somewhere with a clock of its own. */
interface TimeZonesPlace {
  id: string
  /** Such as "Berlin". */
  name: string
  /** Its name in the list of time zones, such as "Europe/Berlin". */
  zone: string
  /** When people work there, such as ["08:30", "17:30"]. From nine to five unless it is given. */
  work?: [from: string, to: string]
  /** The days of the week on which nobody works, 0 for Sunday. Saturday and Sunday unless it is given. */
  daysOff?: number[]
  /** Latitude and longitude. With them the daylight is that of the place and the day, without them it is from seven to seven. */
  at?: [latitude: number, longitude: number]
}
/** What people do in a place at a time. */
type TimeZonesState = "work" | "awake" | "asleep"
interface TimeZonesLabels {
  /** Names the plate, such as "Time of the meeting". */
  time: string
  /** Such as "at work", "awake" and "asleep". */
  states: Record<TimeZonesState, string>
  /** Says in one sentence who is what, such as "Everybody is at work." or "Everybody is awake but Toronto." */
  sentence: (now: { atWork: string[]; awake: string[]; asleep: string[] }) => string
  /** A press goes there, such as "Everybody is at work from 10:00 to 12:00". */
  best: (then: { from: string; to: string; isWork: boolean }) => string
  /** There is no such time on this day. */
  never: string
  /** The clocks change on this day, such as "clocks go 1 h forward". minutes is below 0 when they go back. */
  change: (minutes: number) => string
}
interface TimeZonesProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Names it, such as "Our offices". */
  label: string
  /** The first one is where the day begins and ends. */
  places: TimeZonesPlace[]
  /** The instant at which it begins, such as "2027-03-26T12:00:00.000Z". */
  value: string
  onValueChange: (value: string) => void
  /** How long the plate is. */
  minutes?: number
  /** The steps in which it is pulled, in minutes. */
  step?: number
  /** From when to when people are awake. */
  awake?: [from: string, to: string]
  /** The user's language, for days and times. */
  locale: string
  labels: TimeZonesLabels
}

const wakes: [from: string, to: string] = ["07:00", "22:00"]

/** One day in several places at once. A plate over one hour lies over all of them, and it says who is at work, awake or asleep. Where the sun is up the day is high, and working hours are filled. */
function TimeZones({
  className,
  label,
  places,
  value,
  onValueChange,
  minutes = 60,
  step = 30,
  awake = wakes,
  locale,
  labels,
  ...props
}: TimeZonesProps) {
  const pull = usePull()
  const area = React.useRef<HTMLDivElement>(null)
  const plate = React.useRef<HTMLDivElement>(null)
  const [pulled, setPulled] = React.useState<number>()

  const home = places[0]?.zone ?? "UTC"
  const start = Date.parse(value)
  const day = wallIn(home, start).slice(0, 10)
  const length = minutes * 6e4
  const [span, rows, best] = React.useMemo(() => {
    const span = dayIn(home, day)
    const rows = places.map(({ zone, work = ["09:00", "17:00"], daysOff, at }) => ({
      work: eachDay(zone, span, ...work, worksOn(daysOff)),
      awake: eachDay(zone, span, ...awake),
      sun: at ? sunIn(zone, span, at) : eachDay(zone, span, "07:00", "19:00"),
      change: (offsetOf(zone, span[1]) - offsetOf(zone, span[0])) / 6e4,
    }))
    /** The longest time that suits all, as long as the plate fits. */
    const longest = (lists: Stretch[][]) =>
      common(lists)
        .filter(([from, to]) => to - from >= length)
        .toSorted((a, b) => b[1] - b[0] - (a[1] - a[0]))[0]
    const atWork = longest(rows.map(({ work }) => work))
    const together = atWork ?? longest(rows.map(({ awake }) => awake))
    return [span, rows, together && { stretch: together, isWork: Boolean(atWork) }] as const
  }, [home, day, length, places, awake])

  const from = pulled ?? start
  const stretch: Stretch = [from, from + length]
  const share = (instant: number) => ((instant - span[0]) / (span[1] - span[0])) * 100
  /** What of it is in sight. A plate over midnight goes on after the day. */
  const place = ([a, b]: Stretch) => ({
    insetInlineStart: `${clamp(share(a), 0, 100)}%`,
    width: `${clamp(share(b), 0, 100) - clamp(share(a), 0, 100)}%`,
  })
  const time = (zone: string, instant: number) => sayTime(minuteOf(wallIn(zone, instant).slice(11)), locale)
  const stateOf = (row: (typeof rows)[number]): TimeZonesState =>
    holds(row.work, [from, Math.min(from + length, span[1])])
      ? "work"
      : row.awake.some(([a, b]) => a <= from && from < b)
        ? "awake"
        : "asleep"
  const states = rows.map(stateOf)
  const who = (state: TimeZonesState) => places.flatMap(({ name }, index) => (states[index] === state ? name : []))
  const sentence = labels.sentence({ atWork: who("work"), awake: who("awake"), asleep: who("asleep") })

  const put = (instant: number) => {
    const next = new Date(instant).toISOString()
    if (instant !== start) onValueChange(next)
  }
  /** The nearest step, counted from midnight in the first place. */
  const near = (instant: number) => {
    const steps = Math.round((instant - span[0]) / (step * 6e4)) * step * 6e4
    return clamp(span[0] + steps, span[0], span[1] - step * 6e4)
  }
  const instantAt = (x: number) => span[0] + along(area.current!, x) * (span[1] - span[0])
  const down = (event: React.PointerEvent<HTMLElement>) => {
    const isPlate = plate.current!.contains(event.target as Node)
    // On the plate the pointer keeps its place, elsewhere the plate comes to it.
    const held = isPlate ? instantAt(event.clientX) - start : length / 2
    let last = start
    pull(event, {
      isPull: (x, y) => (Math.abs(x) >= 4 ? true : Math.abs(y) >= 8 ? false : undefined),
      onPull: (_x, _y, { clientX }) => {
        last = near(instantAt(clientX) - held)
        setPulled(last)
      },
      onEnd: (isMeant) => {
        setPulled(undefined)
        if (isMeant) put(last)
      },
    })
  }
  const keys = (event: React.KeyboardEvent<HTMLElement>) => {
    const by = wayOf(event)
    const move = {
      Home: span[0] - start,
      End: span[1] - step * 6e4 - start,
      // The same time on another day, also when the clocks have changed.
      PageDown: instantOf(home, `${addDays(day, -1)}${wallIn(home, start).slice(10)}`) - start,
      PageUp: instantOf(home, `${addDays(day, 1)}${wallIn(home, start).slice(10)}`) - start,
    }[event.key]
    if (!by && move === undefined) return
    event.preventDefault()
    put(start + (move ?? by * step * 6e4))
  }

  const side = "w-44 shrink-0 @max-2xl/zones:w-full @max-2xl/zones:px-3"
  const line = "flex gap-x-(--space-stack) gap-y-1 @max-2xl/zones:flex-col"
  const words = "transition-colors duration-200 motion-reduce:transition-none"
  const glide =
    pulled === undefined
      ? "transition-[inset-inline-start,width] duration-300 ease-out motion-reduce:transition-none"
      : "transition-none"
  return (
    <div
      data-slot="time-zones"
      role="group"
      aria-label={label}
      className={cn("@container/zones flex min-w-0 flex-col gap-(--space-stack) text-sm", className)}
      {...props}
    >
      <div className="min-h-20 @2xl/zones:min-h-0">
        <p className="text-xl leading-snug font-medium tracking-tight text-pretty">
          <RollingNumber>{sentence}</RollingNumber>
        </p>
        {best ? (
          <button
            type="button"
            onClick={() => put(best.stretch[0])}
            className="relative min-h-lh cursor-default rounded-md text-start text-pretty text-muted-foreground outline-hidden transition-colors duration-200 before:absolute before:-inset-x-2 before:-inset-y-2.5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
          >
            <RollingNumber>
              {labels.best({
                from: time(home, best.stretch[0]),
                to: time(home, best.stretch[1]),
                isWork: best.isWork,
              })}
            </RollingNumber>
          </button>
        ) : (
          <p className="min-h-lh text-pretty text-muted-foreground">{labels.never}</p>
        )}
      </div>
      <div className="relative isolate @max-2xl/zones:overflow-hidden @max-2xl/zones:rounded-2xl @max-2xl/zones:bg-bed">
        {/* Names and times lie over the plate, so that it never hides one. */}
        <div className="pointer-events-none relative z-1 flex flex-col gap-y-(--space-item) pt-(--space-item) pb-(--space-stack)">
          <div className={line}>
            <span className={cn(side, "@max-2xl/zones:hidden")} />
            <span
              aria-hidden="true"
              className="relative h-4 min-w-0 flex-1 text-xs text-muted-foreground @max-2xl/zones:flex-none"
            >
              {["06:00", "12:00", "18:00"].map((hour) => (
                <span
                  key={hour}
                  style={{ insetInlineStart: `${share(instantOf(home, `${day}T${hour}`))}%` }}
                  className="absolute w-16 -ms-8 text-center"
                >
                  {sayTime(minuteOf(hour), locale)}
                </span>
              ))}
            </span>
          </div>
          {places.map((one, index) => {
            const row = rows[index]!
            const wall = wallIn(one.zone, from)
            return (
              <div key={one.id} className={line}>
                <div className={cn(side, "flex items-center justify-between gap-3")}>
                  <span className="min-w-0 leading-tight">
                    <span className="block truncate font-medium">{one.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      <RollingNumber>
                        {row.change ? labels.change(row.change) : labels.states[states[index]!]}
                      </RollingNumber>
                    </span>
                  </span>
                  <span className="shrink-0 text-end leading-tight">
                    <RollingNumber
                      className={cn(
                        "block text-base font-medium",
                        words,
                        states[index] === "asleep" && "text-muted-foreground",
                      )}
                    >
                      {sayTime(minuteOf(wall.slice(11)), locale)}
                    </RollingNumber>
                    <RollingNumber className="block text-xs text-muted-foreground">
                      {sayDay(wall, locale, { weekday: "short", day: "numeric" })}
                    </RollingNumber>
                  </span>
                </div>
                <div aria-hidden="true" className="relative h-(--row-height) min-w-0 flex-1 @max-2xl/zones:flex-none">
                  {/* Night and day are one shape, so that it is not darker where they meet. */}
                  <span className="absolute inset-0 opacity-9">
                    <span className="absolute inset-x-0 inset-y-[38%] bg-foreground @2xl/zones:rounded-full" />
                    {row.sun.map((sun) => (
                      <span
                        key={sun[0]}
                        style={place(sun)}
                        className={cn("absolute inset-y-0 rounded-lg bg-foreground", glide)}
                      />
                    ))}
                  </span>
                  {row.work.map((work) => (
                    <span
                      key={work[0]}
                      style={place(work)}
                      className={cn("absolute inset-y-0 rounded-lg bg-foreground/18", glide)}
                    />
                  ))}
                </div>
              </div>
            )
          })}
        </div>
        <div className={cn("absolute inset-0", line)}>
          <span className={cn(side, "@max-2xl/zones:hidden")} />
          <div
            ref={area}
            onPointerDown={down}
            onClick={(event) => {
              if (!plate.current!.contains(event.target as Node)) put(near(instantAt(event.clientX) - length / 2))
            }}
            className="relative min-w-0 flex-1 touch-pan-y rounded-2xl bg-bed @max-2xl/zones:bg-transparent"
          >
            <div
              ref={(element) => {
                plate.current = element
                return lightOnMove(element)
              }}
              role="slider"
              tabIndex={0}
              aria-label={labels.time}
              aria-valuemin={0}
              aria-valuemax={(span[1] - span[0]) / 6e4 - step}
              aria-valuenow={(from - span[0]) / 6e4}
              aria-valuetext={`${places.map(({ name, zone }) => `${name} ${time(zone, from)}`).join(", ")}. ${sentence}`}
              onKeyDown={keys}
              style={place(stretch)}
              className={cn(
                "absolute isolate inset-y-(--plate-inset) cursor-grab rounded-xl bg-plate shadow-raised transition-[inset-inline-start,width] duration-300 ease-out motion-reduce:transition-none outline-hidden select-none before:absolute before:-inset-x-3.5 before:inset-y-0 focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing",
                glide,
              )}
            >
              <span aria-hidden="true" className="nacre absolute inset-0 -z-1 rounded-[inherit]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export { TimeZones, type TimeZonesLabels, type TimeZonesPlace, type TimeZonesProps, type TimeZonesState }
