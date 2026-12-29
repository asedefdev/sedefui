"use client"

import * as React from "react"
import { cn } from "cn"

import { along, between, clamp, line, type Point, useGlide } from "@/registry/sedef/lib/draw"
import { plateCorner } from "@/registry/sedef/lib/plate"
import { wayOf } from "@/registry/sedef/lib/rove"
import { sayDay } from "@/registry/sedef/lib/time"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

/** What is known of one day, week or month. */
interface TrendPoint {
  /** The day it begins, such as "2026-12-28". */
  date: string
  value: number
}
/** What is expected of one day, week or month, and between which numbers it most likely lies. */
interface TrendGuess {
  value: number
  low: number
  high: number
}
interface TrendLabels {
  known: string
  guess: string
  /** Such as "from 28 Dec". */
  guessFrom: (date: string) => string
  /** How many points lie outside of what was expected, such as "2 not as expected". Under 20 letters. */
  strange: (count: number) => string
  /** Such as "in the week of 28 December". */
  at: (date: string) => string
  /** Such as "expected in the week of 1 February". came is what it became, when that is known by now. */
  expectedAt: (date: string, came?: string) => string
  /** Where it goes, in one sentence. */
  ahead: (end: { date: string; value: string; low: string; high: string }) => string
  /** How good the guess of an earlier day was. off is how far it was off on average, such as "7%". */
  back?: (then: { date: string; off: string }) => string
  /** Names the handle, such as "Where the guess begins". Needed with onValueChange. */
  edge?: string
  /** The first column of the table for screen readers, such as "Week". */
  date: string
}
interface TrendProps extends Omit<React.ComponentProps<"figure">, "children"> {
  /** Says what is drawn, such as "Cash that came in". */
  label: string
  /** What is known, from the oldest to the newest. */
  points: TrendPoint[]
  /** The days, weeks or months that are guessed. */
  ahead: string[]
  /**
   * What was to be expected at a place, for somebody who knows only the points before known. Nothing when that is too little to guess
   * from. Keep the function the same between renders.
   */
  expect: (at: number, known: number) => TrendGuess | undefined
  format: (value: number) => string
  locale: string
  labels: TrendLabels
  /** How many points count as known. All of them without it. */
  value?: number
  /** With it the edge can be pulled back, to see what would have been guessed then. */
  onValueChange?: (known: number) => void
  /** How a date is written in a sentence. */
  dateFormat?: Intl.DateTimeFormatOptions
  /** New numbers are on their way. */
  pending?: boolean
  /** Stands there while there are fewer than two points. */
  empty?: React.ReactNode
}

const slide = "[transition:inset-inline-start_250ms_ease-out,inset-inline-end_250ms_ease-out,max-width_250ms_ease-out]"
const usual: Intl.DateTimeFormatOptions = { day: "numeric", month: "long" }

/** Three steps of a scale that holds both numbers. */
function scaleOf(low: number, high: number) {
  const rough = (high - low || Math.abs(high) || 1) / 3
  const power = 10 ** Math.floor(Math.log10(rough))
  const unit = ([1, 2, 2.5, 5].find((one) => one * power >= rough) ?? 10) * power
  const [floor, highest] = [Math.floor(low / unit) * unit, Math.ceil(high / unit) * unit]
  // A number that never changes still needs a scale to stand on.
  return floor === highest
    ? ([low < 0 ? floor - unit : floor, low < 0 ? floor : floor + unit] as const)
    : ([floor, highest] as const)
}

/** Where a number is going. What is known lies on the plate, what is guessed lies on the bed, and pulling the edge back shows how good the guess would have been. */
function Trend({ points, empty, className, label, ...props }: TrendProps) {
  if (points.length > 1) return <Drawn points={points} label={label} className={className} {...props} />
  const { ahead: _, expect: _expect, format: _format, locale: _locale, labels: _labels, ...rest } = props
  const { value: _value, onValueChange: _change, dateFormat: _date, pending, ...figure } = rest
  return (
    <figure
      data-slot="trend"
      aria-label={label}
      aria-busy={pending || undefined}
      className={cn("flex min-w-0 flex-col gap-(--space-stack) text-sm", className)}
      {...figure}
    >
      <p className="text-muted-foreground">{label}</p>
      <div className="relative isolate grid h-64 place-items-center overflow-hidden rounded-2xl bg-bed p-(--space-inset) text-center text-pretty text-muted-foreground">
        <Wait isOn={pending} />
        {!pending && <div>{empty}</div>}
      </div>
    </figure>
  )
}
/* On a surface this large, half the light is enough. */
const Wait = ({ isOn = false }: { isOn?: boolean }) => (
  <span
    aria-hidden="true"
    data-busy={isOn ? "" : undefined}
    className="nacre-wait absolute inset-0 -z-2 rounded-2xl [--nacre:calc(var(--nacre-on-plate)*0.5)]"
  />
)

function Drawn({
  className,
  label,
  points,
  ahead,
  expect,
  format,
  locale,
  labels,
  value,
  onValueChange,
  dateFormat = usual,
  pending = false,
  ...props
}: Omit<TrendProps, "empty">) {
  const [over, setOver] = React.useState<number>()
  const [isPulled, setPulled] = React.useState(false)
  const field = React.useRef<HTMLDivElement>(null)
  const many = points.length + ahead.length
  const { least, past, floor, highest } = React.useMemo(() => {
    /* What was expected of the past never changes. */
    const past = points.map((_, at) => expect(at, at))
    const least = Math.max(
      2,
      past.findIndex((one) => one !== undefined),
    )
    // The scale has room for every guess, so that it stays when the edge is pulled.
    const edges = [0, 0.25, 0.5, 0.75, 1].map((share) => Math.round(least + (points.length - least) * share))
    const guesses = [
      ...past,
      ...edges.flatMap((edge) =>
        Array.from({ length: Math.min(ahead.length, many - edge) }, (_, index) => expect(edge + index, edge)),
      ),
    ].filter((one) => one !== undefined)
    const values = points.map((one) => one.value)
    const [floor, highest] = scaleOf(
      values.concat(guesses.map(({ low }) => low)).reduce((a, b) => Math.min(a, b)),
      values.concat(guesses.map(({ high }) => high)).reduce((a, b) => Math.max(a, b)),
    )
    return { least, past, floor, highest }
  }, [points, ahead.length, many, expect])

  const known = clamp(value ?? points.length, Math.min(least, points.length), points.length)
  const last = known - 1
  const isBack = known < points.length
  const end = Math.min(many, known + ahead.length)
  const dates = [...points.map(({ date }) => date), ...ahead]
  const sayShort = (at: number) => sayDay(dates[at]!, locale, { ...dateFormat, month: "short" })
  const say = (at: number) => sayDay(dates[at]!, locale, dateFormat)
  /** Where nobody could guess, the guess is what came. */
  const all = Array.from({ length: many }, (_, at): TrendGuess => {
    const real = points[Math.min(at, points.length - 1)]!.value
    return (at < known ? past[at] : expect(at, known)) ?? { value: real, low: real, high: real }
  })
  const first = Math.max(
    0,
    past.findIndex((one) => one !== undefined),
  )

  const x = (at: number) => (at / (many - 1)) * 1000
  const y = (amount: number) => 100 - ((amount - floor) / (highest - floor)) * 100
  // Places glide and not amounts, because gliding rounds, and a rate of 0.0004 would be nothing.
  const drawn = useGlide(
    all.flatMap(({ value, low, high }) => [y(value), y(low), y(high)]),
    isPulled ? 120 : 360,
  )
  const part = (from: number, to: number, which: 0 | 1 | 2): Point[] =>
    Array.from({ length: Math.max(0, to - from) }, (_, index) => [x(from + index), drawn[(from + index) * 3 + which]!])
  const real = points.map(({ value }, at): Point => [x(at), y(value)])
  const join = real[last]!
  const strange = points
    .slice(0, known)
    .flatMap(({ value }, at) => (value > all[at]!.high || value < all[at]!.low ? [at] : []))

  const at = Math.min(over ?? last, end - 1)
  const isGuess = at >= known
  const shown = isGuess ? all[at]!.value : points[at]!.value
  const came = isGuess ? points[at]?.value : undefined
  const misses = points.slice(known, end).map(({ value }, index) => {
    const guess = all[known + index]!.value
    return Math.abs(value - guess) / (Math.abs(guess) || 1)
  })
  const off = (misses.reduce((sum, one) => sum + one, 0) / (misses.length || 1)).toLocaleString(locale, {
    style: "percent",
  })
  const place = (one: number) => `${(one / (many - 1)) * 100}%`
  const go = (next: number) => {
    const to = clamp(Math.round(next), Math.min(least, points.length), points.length)
    if (to !== known) onValueChange?.(to)
  }

  const months = dates.flatMap((date, index) =>
    index < many - 2 && (index ? date.slice(0, 7) !== dates[index - 1]!.slice(0, 7) : date.endsWith("-01"))
      ? [index]
      : [],
  )
  const ticks = months.filter((_, order) => order % Math.ceil(months.length / 13) === 0)
  const isYears = months.length > 13
  const final = all[end - 1]!
  return (
    <figure
      data-slot="trend"
      aria-label={label}
      aria-busy={pending || undefined}
      className={cn("@container/trend flex min-w-0 flex-col gap-(--space-stack) text-sm", className)}
      {...props}
    >
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div className="min-w-0">
          <p className="text-muted-foreground">{label}</p>
          <RollingNumber className="text-3xl font-medium tracking-tight">{format(shown)}</RollingNumber>
          <p className="min-h-lh text-muted-foreground">
            <RollingNumber>
              {isGuess ? labels.expectedAt(say(at), came === undefined ? undefined : format(came)) : labels.at(say(at))}
            </RollingNumber>
          </p>
        </div>
        <p className="min-h-[2lh] max-w-md text-pretty text-muted-foreground @xl/trend:text-end">
          <RollingNumber>
            {isBack && labels.back
              ? labels.back({ date: sayShort(last), off })
              : ahead.length > 0 &&
                labels.ahead({
                  date: say(end - 1),
                  value: format(final.value),
                  low: format(final.low),
                  high: format(final.high),
                })}
          </RollingNumber>
        </p>
      </div>
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3">
        <div
          aria-hidden="true"
          className="relative mt-12 mb-3 text-end text-xs text-muted-foreground tabular-nums @max-lg/trend:hidden"
        >
          {[0, 1, 2]
            .map((one) => floor + ((highest - floor) * one) / 2)
            .map((amount) => (
              <React.Fragment key={amount}>
                <span className="block h-0 overflow-hidden">{format(amount)}</span>
                <span style={{ top: `${y(amount)}%` }} className="absolute end-0 -translate-y-1/2 whitespace-nowrap">
                  {format(amount)}
                </span>
              </React.Fragment>
            ))}
        </div>
        <div
          onPointerMove={(event) => {
            if (!isPulled) setOver(clamp(Math.round(along(field.current!, event.clientX) * (many - 1)), 0, end - 1))
          }}
          onPointerLeave={() => setOver(undefined)}
          onPointerCancel={() => setOver(undefined)}
          className="relative isolate col-start-2 h-64 rounded-2xl bg-bed [--pad:calc(var(--plate-inset)+0.625rem)] @max-lg/trend:col-span-2 @max-lg/trend:col-start-1"
        >
          <Wait isOn={pending} />
          <div className="absolute inset-x-(--pad) inset-y-0 -z-1">
            <span
              aria-hidden="true"
              style={{ insetInlineEnd: `calc(100% - ${place(last)} - 0.625rem)` }}
              className={cn(
                "absolute inset-y-(--plate-inset) -start-2.5 bg-plate shadow-raised motion-reduce:[transition:none]",
                slide,
                isPulled && "[transition-duration:80ms]",
                plateCorner,
              )}
            />
          </div>
          <div
            ref={field}
            aria-hidden="true"
            className={cn(
              "absolute inset-x-(--pad) top-12 bottom-3 transition-opacity duration-200 motion-reduce:transition-none",
              pending && "opacity-45",
            )}
          >
            <svg
              viewBox="0 0 1000 100"
              preserveAspectRatio="none"
              className="absolute inset-0 size-full overflow-visible fill-none stroke-foreground rtl:-scale-x-100 [&_path]:[vector-effect:non-scaling-stroke]"
            >
              <path
                d={between(part(first, known, 2), part(first, known, 1))}
                className="fill-foreground/6 stroke-none"
              />
              <path
                d={between([join, ...part(known, end, 2)], [join, ...part(known, end, 1)])}
                className="fill-foreground/12 stroke-none"
              />
              <path d={line(real.slice(last))} className="stroke-foreground/35" strokeWidth="2" />
              <path
                d={line([join, ...part(known, end, 0)])}
                strokeWidth="2"
                strokeDasharray="1 6"
                strokeLinecap="round"
              />
              <path d={line(real.slice(0, known))} strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {strange.map((one) => (
              <span
                key={one}
                style={{ insetInlineStart: place(one), top: `${y(points[one]!.value)}%` }}
                className="absolute -ms-1 -mt-1 size-2 rounded-full bg-warning transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0"
              />
            ))}
            <span
              style={{ insetInlineStart: place(at) }}
              className={cn(
                "absolute -top-2 -bottom-1 -ms-px w-0.5 rounded-full bg-foreground/12 transition-[inset-inline-start,opacity] duration-100 ease-out motion-reduce:transition-none",
                over === undefined && "opacity-0",
              )}
            />
            <span
              style={{ insetInlineStart: place(at), top: `${y(shown)}%` }}
              className="absolute -ms-1.5 -mt-1.5 size-3 rounded-full bg-foreground shadow-[0_0_0_4px_var(--plate)] transition-[inset-inline-start,top] duration-100 ease-out motion-reduce:transition-none"
            />
          </div>
          <div className="pointer-events-none absolute inset-x-(--pad) inset-y-0">
            <p
              style={{ maxWidth: `calc(${place(last)} - 0.5rem)` }}
              className={cn(
                "absolute start-1 top-3 text-xs motion-reduce:[transition:none]",
                slide,
                isPulled && "[transition-duration:80ms]",
              )}
            >
              <span className="block truncate font-medium">{labels.known}</span>
              <RollingNumber className="block truncate text-muted-foreground">
                {labels.strange(strange.length)}
              </RollingNumber>
            </p>
            {ahead.length > 0 && (
              <p
                style={{ insetInlineStart: `min(${place(last)}, 100% - var(--word))` }}
                className={cn(
                  "absolute top-3 ps-6 text-xs whitespace-nowrap [--word:6rem] motion-reduce:[transition:none] @max-lg/trend:ps-4 @max-lg/trend:[--word:4rem]",
                  slide,
                  isPulled && "[transition-duration:80ms]",
                )}
              >
                <span className="block font-medium">{labels.guess}</span>
                {/* In little room the date above the drawing says it. */}
                <RollingNumber className="text-muted-foreground @max-lg/trend:sr-only">
                  {labels.guessFrom(sayShort(last))}
                </RollingNumber>
              </p>
            )}
            {onValueChange && least < points.length && (
              <button
                type="button"
                role="slider"
                aria-label={labels.edge}
                aria-valuemin={least}
                aria-valuemax={points.length}
                aria-valuenow={known}
                aria-valuetext={say(last)}
                style={{ insetInlineStart: place(last) }}
                onPointerDown={(event) => {
                  event.currentTarget.setPointerCapture(event.pointerId)
                  setPulled(true)
                  setOver(undefined)
                }}
                onPointerMove={(event) => {
                  if (isPulled) go(along(field.current!, event.clientX) * (many - 1) + 1)
                }}
                onPointerUp={() => setPulled(false)}
                onPointerCancel={() => setPulled(false)}
                onKeyDown={(event) => {
                  const by = { End: many, Home: -many }[event.key] ?? wayOf(event)
                  if (!by) return
                  event.preventDefault()
                  go(known + by)
                }}
                className="group/edge pointer-events-auto absolute inset-y-0 -ms-2.5 w-8 cursor-ew-resize touch-none outline-hidden"
              >
                <span className="absolute start-3.5 bottom-5 h-9 w-1 rounded-full bg-foreground/30 transition duration-200 group-hover/edge:bg-foreground/60 group-focus-visible/edge:scale-y-110 group-focus-visible/edge:bg-foreground group-active/edge:scale-y-110 motion-reduce:transition-none" />
              </button>
            )}
          </div>
        </div>
        <div
          aria-hidden="true"
          className="relative col-start-2 mx-3 mt-1.5 h-4 text-xs text-muted-foreground @max-lg/trend:col-span-2 @max-lg/trend:col-start-1"
        >
          {ticks.map((index, order) => (
            <span
              key={dates[index]}
              style={{ insetInlineStart: place(index) }}
              className={cn(
                "absolute whitespace-nowrap",
                ticks.length > 5 && order % Math.ceil(ticks.length / 5) && "@max-2xl/trend:hidden",
              )}
            >
              {sayDay(dates[index]!, locale, { month: "short", year: isYears ? "2-digit" : undefined })}
            </span>
          ))}
        </div>
      </div>
      <div className="sr-only">
        <table>
          <thead>
            <tr>
              <th scope="col">{labels.date}</th>
              <th scope="col">{labels.known}</th>
              <th scope="col">{labels.guess}</th>
            </tr>
          </thead>
          <tbody>
            {dates.slice(0, end).map((date, index) => (
              <tr key={date}>
                <th scope="row">{say(index)}</th>
                <td>{points[index] && format(points[index].value)}</td>
                <td>{(index >= known || past[index]) && format(all[index]!.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  )
}

export { Trend, type TrendGuess, type TrendLabels, type TrendPoint, type TrendProps }
