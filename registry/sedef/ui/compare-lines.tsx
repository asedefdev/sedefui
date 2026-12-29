"use client"

import * as React from "react"
import { cn } from "cn"

import { apart, axisOf, monthStarts } from "@/registry/sedef/lib/axis"
import { along, clamp, line, type Point, useGlide } from "@/registry/sedef/lib/draw"
import { passLight } from "@/registry/sedef/lib/motion"
import { rove, wayOf } from "@/registry/sedef/lib/rove"
import { sayDay } from "@/registry/sedef/lib/time"
import { useSize } from "@/registry/sedef/lib/use-size"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"
import { SegmentedControl, SegmentedControlItem } from "@/registry/sedef/ui/segmented-control"

/** One of those that are compared, with a number for each date. */
interface ComparedLine {
  id: string
  name: string
  /** One for each date. Leave out what nobody knows, such as the days before a branch opened. */
  values: (number | undefined)[]
}
interface CompareLinesLabels {
  /** The two ways to compare, such as "Amounts" and "Same start". */
  amounts: string
  change: string
  /** Names the choice between them. */
  by: string
  /** Names the handle that moves the start, such as "Where all begin". */
  start: string
  /** Such as "in the week of 28 December". since is there when all begin at the same point. */
  at: (date: string, since?: string) => string
  /** Such as "2nd of 6". */
  rank: (of: { place: number; count: number }) => string
  /** The first column of the table for screen readers, such as "Week". */
  date: string
}
interface CompareLinesProps extends Omit<React.ComponentProps<"figure">, "children"> {
  /** Says what is compared, such as "Orders by branch". */
  label: string
  /** The day on which each week or month begins, from the oldest to the newest. */
  dates: string[]
  lines: ComparedLine[]
  format: (value: number) => string
  locale: string
  labels: CompareLinesLabels
  /** The id of the line in front. The first one without it. */
  value?: string
  onValueChange: (id: string) => void
  /** The place of the date at which all lines begin at the same point. They show their amounts without it. */
  start?: number
  /** With it people choose between the amounts and the same start, and pull the start. */
  onStartChange?: (start: number | undefined) => void
  /** How a date is written in a sentence. */
  dateFormat?: Intl.DateTimeFormatOptions
  /** New numbers are on their way. */
  pending?: boolean
  /** Stands there while there is nothing to compare. */
  empty?: React.ReactNode
}

const usual: Intl.DateTimeFormatOptions = { day: "numeric", month: "long" }
/** Above and below the lines, in pixels. */
const pad = 20

/** Several lines on one scale. One is ink and the others step back, each has its name at its end, and all of them can begin at the same point. */
function CompareLines({ className, label, empty, ...props }: CompareLinesProps) {
  if (props.lines.length && props.dates.length > 1) return <Drawn label={label} className={className} {...props} />
  const { dates: _, lines: _lines, format: _format, locale: _locale, labels: _labels, value: _value, ...rest } = props
  const { onValueChange: _change, start: _start, onStartChange: _pull, dateFormat: _date, pending, ...figure } = rest
  return (
    <figure
      data-slot="compare-lines"
      aria-label={label}
      aria-busy={pending || undefined}
      className={cn("flex min-w-0 flex-col gap-(--space-stack) text-sm", className)}
      {...figure}
    >
      <p className="text-muted-foreground">{label}</p>
      <div className="relative isolate grid h-72 place-items-center overflow-hidden rounded-2xl bg-bed p-(--space-inset) text-center text-pretty text-muted-foreground">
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
  dates,
  lines,
  format,
  locale,
  labels,
  value,
  onValueChange,
  start,
  onStartChange,
  dateFormat = usual,
  pending = false,
  ...props
}: Omit<CompareLinesProps, "empty">) {
  const [bed, { width: full }] = useSize<HTMLDivElement>()
  const [plot, { width, height }] = useSize<HTMLDivElement>()
  const [over, setOver] = React.useState<number>()
  const [isPulled, setPulled] = React.useState(false)
  const last = dates.length - 1
  const front = lines.find(({ id }) => id === value) ?? lines[0]!
  const isNarrow = full > 0 && full < 520
  /** A name is high enough for a finger where the screen is small. */
  const row = isNarrow ? 40 : 28
  const from = start === undefined ? undefined : clamp(start, 0, last - 1)

  /* What is drawn: amounts, or how much each one changed. Whoever came later begins on their own first day. */
  const read = React.useMemo(
    () =>
      lines.map(({ values }) => {
        const own = dates.map((_, at) => values[at])
        if (from === undefined) return own
        const base = own.slice(from).find((one) => one !== undefined && one !== 0)
        return own.map((one) => (one === undefined || base === undefined ? undefined : (one - base) / Math.abs(base)))
      }),
    [lines, dates, from],
  )
  const known = read.flat().filter((one) => one !== undefined)
  const steps = axisOf(
    known.reduce((a, b) => Math.min(a, b), from === undefined ? (known[0] ?? 0) : 0),
    known.reduce((a, b) => Math.max(a, b), from === undefined ? (known[0] ?? 0) : 0),
  )
  const [low, high] = [steps[0]!, steps.at(-1)!]
  const y = (amount: number) => (height - pad * 2) * (1 - (amount - low) / (high - low)) + pad
  const x = (at: number) => (at / last) * width
  const ends = read.map((own) => own.findLastIndex((one) => one !== undefined))
  const wishes = read.map((own, index) => y(own[ends[index]!] ?? low))
  const names = apart(wishes, row, height)

  /* A place without a number lies where the last known one was. It is not drawn, and the others can glide past it. */
  const flat = read.flatMap((own) => {
    let near = own.find((one) => one !== undefined) ?? low
    return own.map((one) => y((near = one ?? near)))
  })
  // It glides for new numbers, and not because the room around it changed.
  const [seen, setSeen] = React.useState(height)
  React.useEffect(() => {
    const frame = requestAnimationFrame(() => setSeen(height))
    return () => cancelAnimationFrame(frame)
  }, [height])
  const glide = seen !== height ? 0 : isPulled ? 90 : 360
  const drawn = useGlide([...flat, ...names], glide)
  const at = (index: number, date: number) => drawn[index * dates.length + date]!
  const nameAt = (index: number) => drawn[lines.length * dates.length + index]!
  const chosen = lines.indexOf(front)
  const [lies] = useGlide([names[chosen]!], glide)

  const plate = React.useRef<HTMLSpanElement>(null)
  const lit = React.useRef(front.id)
  React.useEffect(() => {
    if (lit.current !== front.id && plate.current) passLight(plate.current)
    lit.current = front.id
  }, [front.id])

  /** The parts of a line between two dates, without what nobody knows. */
  const runs = (index: number, first: number, end: number) => {
    const parts: Point[][] = [[]]
    for (let date = first; date <= end; date++)
      if (read[index]![date] === undefined) parts.push([])
      else parts.at(-1)!.push([x(date), at(index, date)])
    return parts
      .filter((part) => part.length > 1)
      .map(line)
      .join("")
  }
  const shown = over ?? last
  const say = (amount: number | undefined) =>
    amount === undefined
      ? "–"
      : from === undefined
        ? format(amount)
        : amount.toLocaleString(locale, { style: "percent", signDisplay: "exceptZero", maximumFractionDigits: 0 })
  const own = read[chosen]![shown]
  const there = read.flatMap((one) => (one[shown] === undefined ? [] : [one[shown]!]))
  /** The first day that the line in front can be compared with. */
  const since = Math.max(
    from ?? 0,
    front.values.findIndex((one, date) => date >= (from ?? 0) && !!one),
  )
  const day = (date: number) => sayDay(dates[date]!, locale, dateFormat)
  const nearest = (event: React.PointerEvent) => clamp(Math.round(along(plot.current!, event.clientX) * last), 0, last)
  const go = (next: number) => {
    const to = clamp(Math.round(next), 0, last - 1)
    if (to !== from) onStartChange?.(to)
  }
  const ticks = monthStarts(dates)
  const isYears = Date.parse(dates[last]!) - Date.parse(dates[0]!) > 400 * 864e5
  const place = (date: number) => `${(date / last) * 100}%`
  const order = lines.map((_, index) => index).sort((a, b) => names[a]! - names[b]!)
  return (
    <figure
      data-slot="compare-lines"
      aria-label={label}
      aria-busy={pending || undefined}
      className={cn("@container/lines flex min-w-0 flex-col gap-(--space-stack) text-sm", className)}
      {...props}
    >
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <p className="text-muted-foreground">
            {label}, <RollingNumber>{front.name}</RollingNumber>
          </p>
          <span className="flex items-baseline gap-2">
            <RollingNumber dir="ltr" className="text-3xl font-medium tracking-tight">
              {say(own)}
            </RollingNumber>
            <RollingNumber className="text-muted-foreground">
              {own !== undefined &&
                there.length > 1 &&
                labels.rank({ place: there.filter((one) => one > own).length + 1, count: there.length })}
            </RollingNumber>
          </span>
          <p className="min-h-lh text-muted-foreground">
            <RollingNumber>{labels.at(day(shown), from === undefined ? undefined : day(since))}</RollingNumber>
          </p>
        </div>
        {onStartChange && (
          <SegmentedControl
            aria-label={labels.by}
            value={from === undefined ? "amounts" : "change"}
            onValueChange={(next) => onStartChange(next === "change" ? 0 : undefined)}
          >
            <SegmentedControlItem value="amounts">{labels.amounts}</SegmentedControlItem>
            <SegmentedControlItem value="change">{labels.change}</SegmentedControlItem>
          </SegmentedControl>
        )}
      </div>
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3">
        <div
          aria-hidden="true"
          className="relative my-2 min-w-10 text-end text-xs text-muted-foreground @max-lg/lines:hidden"
        >
          {steps.map((step, index) => (
            <React.Fragment key={index}>
              <span className="block h-0 overflow-hidden">{say(step)}</span>
              <RollingNumber
                dir="ltr"
                style={{ top: y(step) }}
                className="absolute end-0 -translate-y-1/2 whitespace-nowrap"
              >
                {say(step)}
              </RollingNumber>
            </React.Fragment>
          ))}
        </div>
        <div
          ref={bed}
          style={{ height: Math.max(288, lines.length * row + 16) }}
          className="relative isolate col-start-2 grid grid-cols-[minmax(0,1fr)_7rem] rounded-2xl bg-bed py-2 ps-4 pe-(--plate-inset) @max-lg/lines:col-span-2 @max-lg/lines:col-start-1 @lg/lines:grid-cols-[minmax(0,1fr)_11rem]"
        >
          <Wait isOn={pending} />
          <div
            ref={plot}
            onPointerMove={(event) => !isPulled && setOver(nearest(event))}
            onPointerLeave={() => setOver(undefined)}
            onPointerCancel={() => setOver(undefined)}
            onClick={(event) => {
              const date = clamp(Math.round(along(plot.current!, event.clientX) * last), 0, last)
              const high = event.clientY - plot.current!.getBoundingClientRect().top
              const gaps = lines.map((_, index) =>
                read[index]![date] === undefined ? Infinity : Math.abs(at(index, date) - high),
              )
              const near = gaps.indexOf(Math.min(...gaps))
              if (gaps[near]! < 28) onValueChange(lines[near]!.id)
            }}
            className={cn(
              "relative transition-opacity duration-200 motion-reduce:transition-none",
              pending && "opacity-45",
            )}
          >
            <span
              aria-hidden="true"
              style={{ top: y(0) }}
              className={cn(
                "pointer-events-none absolute inset-x-0 -mt-px h-0.5 rounded-full bg-foreground/12 transition-opacity duration-300 motion-reduce:transition-none",
                (from === undefined || height === 0) && "opacity-0",
              )}
            />
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 size-full overflow-visible fill-none stroke-foreground rtl:-scale-x-100"
            >
              {width > 0 &&
                // Every line lies here twice, pale below and in ink above all others, so that one can fade into the other.
                [false, true].map((isInk) =>
                  lines.map(({ id }, index) => {
                    const end = ends[index]!
                    if (end < 0) return null
                    const [ex, ey, ny] = [x(end), at(index, end), nameAt(index)]
                    const [out, half] = [width + (isNarrow ? 10 : 18), (ex + width + 14) / 2]
                    return (
                      <g
                        key={`${id} ${isInk}`}
                        strokeWidth={isInk ? 2.5 : 1.75}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className={cn(
                          "transition-opacity duration-300 motion-reduce:transition-none",
                          isInk ? index !== chosen && "opacity-0" : "opacity-25",
                        )}
                      >
                        <path d={runs(index, from ?? 0, last)} />
                        {!!from && <path d={runs(index, 0, from)} className="opacity-35" />}
                        {/* From the end of the line to its name. */}
                        <path
                          d={`M${ex} ${ey}C${half} ${ey} ${half} ${ny} ${out} ${ny}`}
                          strokeWidth="1.75"
                          strokeDasharray="0.1 5"
                        />
                      </g>
                    )
                  }),
                )}
            </svg>
            <span
              aria-hidden="true"
              style={{ insetInlineStart: place(shown) }}
              className={cn(
                "pointer-events-none absolute inset-y-2 -ms-px w-0.5 rounded-full bg-foreground/12 transition-[inset-inline-start,opacity] duration-100 ease-out motion-reduce:transition-none",
                over === undefined && "opacity-0",
              )}
            />
            {own !== undefined && height > 0 && (
              <span
                aria-hidden="true"
                style={{ insetInlineStart: place(shown), top: at(chosen, shown) }}
                className="pointer-events-none absolute -ms-1.5 -mt-1.5 size-3 rounded-full bg-foreground transition-[inset-inline-start] duration-100 ease-out motion-reduce:transition-none"
              />
            )}
            {onStartChange && (
              <button
                type="button"
                role="slider"
                inert={from === undefined}
                aria-label={labels.start}
                aria-valuemin={0}
                aria-valuemax={last - 1}
                aria-valuenow={from ?? 0}
                aria-valuetext={day(from ?? 0)}
                style={{ insetInlineStart: place(from ?? 0) }}
                onClick={(event) => event.stopPropagation()}
                onPointerDown={(event) => {
                  event.currentTarget.setPointerCapture(event.pointerId)
                  setPulled(true)
                  setOver(undefined)
                }}
                onPointerMove={(event) => {
                  if (isPulled) go(along(plot.current!, event.clientX) * last)
                }}
                onPointerUp={() => setPulled(false)}
                onPointerCancel={() => setPulled(false)}
                onKeyDown={(event) => {
                  const by = { Home: -last, End: last }[event.key] ?? wayOf(event)
                  if (!by) return
                  event.preventDefault()
                  go((from ?? 0) + by)
                }}
                className={cn(
                  "group/start absolute inset-y-0 -ms-5 w-10 cursor-ew-resize touch-none transition-[opacity,inset-inline-start] duration-100 outline-hidden motion-reduce:transition-none",
                  from === undefined && "opacity-0",
                )}
              >
                <span className="absolute inset-y-1 start-1/2 -ms-px w-0.5 rounded-full bg-foreground/20 transition-colors duration-200 group-hover/start:bg-foreground/40 group-focus-visible/start:bg-foreground motion-reduce:transition-none" />
                <span className="absolute start-1/2 bottom-3 -ms-0.5 h-9 w-1 rounded-full bg-foreground/40 transition duration-200 group-hover/start:bg-foreground/70 group-focus-visible/start:scale-y-110 group-focus-visible/start:bg-foreground group-active/start:scale-y-110 motion-reduce:transition-none" />
              </button>
            )}
          </div>
          <div role="radiogroup" aria-label={label} onKeyDown={rove} className="relative isolate ms-3 @lg/lines:ms-5">
            {height > 0 && (
              <>
                <span
                  ref={plate}
                  aria-hidden="true"
                  style={{ top: lies! - row / 2 + 1, height: row - 2 }}
                  className="nacre absolute inset-x-0 -z-1 rounded-[min(0.75rem,var(--radius))] bg-plate shadow-raised"
                />
                {order.map((index) => {
                  const one = lines[index]!
                  const isOn = index === chosen
                  return (
                    <button
                      key={one.id}
                      type="button"
                      role="radio"
                      data-one=""
                      aria-checked={isOn}
                      tabIndex={isOn ? 0 : -1}
                      title={one.name}
                      style={{ top: nameAt(index) - row / 2, height: row }}
                      onClick={() => onValueChange(one.id)}
                      className={cn(
                        "absolute inset-x-0 flex cursor-default rounded-[min(0.75rem,var(--radius))] px-2.5 text-start text-muted-foreground transition-colors duration-200 outline-hidden select-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-checked:text-foreground motion-reduce:transition-none",
                        isNarrow ? "flex-col justify-center text-xs leading-tight" : "items-center gap-2",
                      )}
                    >
                      <span className={cn("max-w-full min-w-0 truncate font-medium", !isNarrow && "flex-1")}>
                        {one.name}
                      </span>
                      <RollingNumber dir="ltr" className="text-xs">
                        {say(read[index]![shown])}
                      </RollingNumber>
                    </button>
                  )
                })}
              </>
            )}
          </div>
        </div>
        <div
          aria-hidden="true"
          className="relative col-start-2 ms-4 me-[calc(7rem+var(--plate-inset))] mt-1.5 h-4 text-xs text-muted-foreground @max-lg/lines:col-span-2 @max-lg/lines:col-start-1 @lg/lines:me-[calc(11rem+var(--plate-inset))]"
        >
          {ticks.map((date, order) => (
            <span
              key={dates[date]}
              style={{ insetInlineStart: place(date) }}
              className={cn(
                "absolute whitespace-nowrap",
                // With its year a month is longer, so fewer of them fit side by side.
                isYears && order % 2 && "@2xl/lines:@max-4xl/lines:hidden",
                ticks.length > 4 && order % Math.ceil(ticks.length / (isYears ? 3 : 4)) && "@max-2xl/lines:hidden",
              )}
            >
              {sayDay(dates[date]!, locale, { month: "short", year: isYears ? "2-digit" : undefined })}
            </span>
          ))}
        </div>
      </div>
      <div className="sr-only">
        <table>
          <thead>
            <tr>
              <th scope="col">{labels.date}</th>
              {lines.map(({ id, name }) => (
                <th key={id} scope="col">
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {dates.map((date, index) => (
              <tr key={date}>
                <th scope="row">{day(index)}</th>
                {read.map((own, one) => (
                  <td key={lines[one]!.id}>{say(own[index])}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  )
}

export { CompareLines, type ComparedLine, type CompareLinesLabels, type CompareLinesProps }
