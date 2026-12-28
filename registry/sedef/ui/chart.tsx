"use client"

import * as React from "react"
import { Slider } from "@base-ui/react/slider"
import { cn } from "cn"

import { BotIcon, TableIcon } from "@/registry/sedef/lib/icons"
import { smoothText } from "@/registry/sedef/lib/motion"
import { Button } from "@/registry/sedef/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/sedef/ui/popover"
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/registry/sedef/ui/table"

/** One bar, with what it is compared with. */
interface ChartBar {
  id: string
  /** Names it in full, such as "Week 39, 21 to 27 Sep". */
  label: string
  value: number
  /** The same at the time it is compared with. It stands behind the bar, softer and wider. */
  before?: number
}

/** From one bar up to another, without the last. [0, bars.length] is all of them. */
type ChartRange = [from: number, to: number]

interface ChartLabels {
  /** What the bars show, such as "This year". */
  now: string
  /** What they are compared with, such as "Last year". Needed when bars have a before. */
  before?: string
  /** What one bar is, such as "Week". The first column of the table. */
  bar: string
  /** The two edges of the plate, such as "First week" and "Last week". Needed with a range. */
  from?: string
  to?: string
  /** The button that shows the numbers, such as "Show as table". */
  table: string
}

interface ChartProps {
  className?: string
  /** Says what is drawn, such as "Revenue by week". */
  label: string
  bars: ChartBar[]
  /** Short, for the scale at the side, such as €750K. */
  format: (value: number) => string
  /** In full, for the line above and for the table. */
  formatFull?: (value: number) => string
  labels: ChartLabels
  /** What the plate lies under. Everything else on the screen is about it. */
  range?: ChartRange
  /** While the plate is pulled, at each bar. */
  onRangeChange?: (range: ChartRange) => void
  /** When it is let go, and after each key. Ask the server here. */
  onRangeCommitted?: (range: ChartRange) => void
  /** The line above, while the pointer is on no bar. Say what the plate covers. */
  summary?: React.ReactNode
  /** Names along the bottom, each from the bar it begins at. */
  marks?: { at: number; label: string }[]
  /** New numbers are on their way. The old ones stay, faded. */
  pending?: boolean
  /** Stands in the middle when there are no bars. Say why, and what to do. */
  empty?: React.ReactNode
  /** ChartNote, for what is worth knowing about one bar. */
  children?: React.ReactNode
}

/** A round step, so that three or four bands reach over the highest bar. */
function stepFor(span: number) {
  const rough = span / 3.4
  const power = 10 ** Math.floor(Math.log10(rough))
  return ([1, 2, 2.5, 5].find((one) => one * power >= rough) ?? 10) * power
}

/** Says where a bar begins, or where a part of one is. */
const Place = React.createContext<((at: number) => string) | null>(null)

const corner = "rounded-[max(0px,calc(var(--radius)*1.5-var(--plate-inset)))]"
const fade = "transition-opacity duration-200 motion-reduce:transition-none"
const round = "[--round:calc(3px*min(1,var(--corner)*4))]"

/** Bars on a bed. The plate lies under the time the screen is about, and is pulled by its edges or moved as a whole. */
function Chart({
  className,
  label,
  bars,
  format,
  formatFull = format,
  labels,
  range,
  onRangeChange,
  onRangeCommitted,
  summary,
  marks = [],
  pending = false,
  empty,
  children,
}: ChartProps) {
  const [over, setOver] = React.useState<number>()
  const [isTable, setTable] = React.useState(false)
  const field = React.useRef<HTMLDivElement>(null)

  const count = bars.length
  const [from, to] = range ?? [0, count]
  const canPull = range !== undefined && onRangeChange !== undefined && count > 0
  const hasBefore = bars.some(({ before }) => before !== undefined)
  const values = bars.flatMap(({ value, before = 0 }) => [value, before])
  const [least, most] = [Math.min(0, ...values), Math.max(0, ...values)]
  const step = stepFor(most - least || 1)
  const [bottom, top] = [Math.floor(least / step) * step, Math.max(Math.ceil(most / step), least < 0 ? 0 : 1) * step]
  const bands = Math.round((top - bottom) / step)
  const percent = (part: number) => `${((part / (top - bottom)) * 100).toFixed(2)}%`
  /** From zero up, or down for less than nothing. */
  const column = (value: number) => ({ bottom: percent(Math.min(value, 0) - bottom), height: percent(Math.abs(value)) })
  const place = (at: number) => `calc(var(--pad) + (100% - 2 * var(--pad)) * ${count ? at / count : 0})`

  /** How far a point is from where reading begins, in bars. */
  const reach = (x: number) => {
    const { left, right, width } = field.current!.getBoundingClientRect()
    return ((getComputedStyle(field.current!).direction === "rtl" ? right - x : x - left) / width) * count
  }

  const shown = over === undefined || isTable ? undefined : bars[over]
  const spoken = (bar: ChartBar | undefined) => (bar ? `${bar.label}, ${formatFull(bar.value)}` : "")
  return (
    <Place value={place}>
      <figure
        data-slot="chart"
        aria-label={label}
        aria-busy={pending || undefined}
        className={cn("@container/chart flex min-w-0 flex-col gap-(--space-item) text-sm", round, className)}
      >
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-(--space-stack) gap-y-1 @lg/chart:grid-cols-[minmax(0,1fr)_auto_auto]">
          {/* Two lines in a narrow chart, whatever they say, so that nothing below moves. */}
          <p
            ref={smoothText}
            data-slot="chart-summary"
            className="line-clamp-2 min-h-[2lh] tabular-nums @lg/chart:line-clamp-1 @lg/chart:min-h-[1lh]"
          >
            {shown ? (
              <>
                <span className="text-muted-foreground">{shown.label}</span>{" "}
                <strong className="ms-1 font-medium">{formatFull(shown.value)}</strong>
                {shown.before !== undefined && (
                  <span className="ms-2 text-muted-foreground">
                    {labels.before} {formatFull(shown.before)}
                  </span>
                )}
              </>
            ) : (
              (summary ?? <span className="font-medium">{label}</span>)
            )}
          </p>
          {hasBefore && (
            <div
              data-slot="chart-legend"
              className="row-start-2 flex flex-wrap gap-x-3 text-xs text-muted-foreground @lg/chart:col-start-2 @lg/chart:row-start-1"
            >
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-1 rounded-t-(--round) bg-brand" />
                {labels.now}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-2.5 rounded-t-(--round) bg-foreground/18" />
                {labels.before}
              </span>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={labels.table}
            aria-pressed={isTable}
            inert={count === 0}
            onClick={() => setTable(!isTable)}
            className={cn(
              "col-start-2 row-start-1 aria-pressed:bg-bed @lg/chart:col-start-3",
              count === 0 && "opacity-0",
            )}
          >
            <TableIcon />
          </Button>
        </div>
        <div className="grid min-h-0 flex-1 grid-cols-[auto_minmax(0,1fr)] grid-rows-[1fr_auto] gap-x-(--space-item) gap-y-1.5">
          <div
            aria-hidden="true"
            data-slot="chart-scale"
            className={cn(
              "relative mt-9.5 mb-2.5 min-w-9 text-end text-xs text-muted-foreground tabular-nums",
              fade,
              (isTable || !count) && "opacity-0",
            )}
          >
            {/* Holds the room for the longest one. */}
            {Array.from({ length: bands + 1 }, (_, band) => bottom + band * step)
              .filter((value) => value !== 0 || bottom < 0)
              .map((value) => (
                <React.Fragment key={value}>
                  <span className="block h-0 overflow-hidden">{format(value)}</span>
                  <span
                    style={{ bottom: percent(value - bottom) }}
                    className="absolute end-0 translate-y-1/2 whitespace-nowrap transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0"
                  >
                    {format(value)}
                  </span>
                </React.Fragment>
              ))}
          </div>
          <div
            data-slot="chart-plot"
            onPointerMove={(event) => {
              const isPulling = event.buttons > 0
              event.currentTarget.toggleAttribute("data-pulling", isPulling && canPull)
              setOver(
                (isPulling && canPull) || !count
                  ? undefined
                  : Math.min(count - 1, Math.max(0, Math.floor(reach(event.clientX)))),
              )
            }}
            onPointerUp={(event) => event.currentTarget.removeAttribute("data-pulling")}
            onPointerLeave={(event) => {
              event.currentTarget.removeAttribute("data-pulling")
              setOver(undefined)
            }}
            onPointerCancel={(event) => {
              event.currentTarget.removeAttribute("data-pulling")
              setOver(undefined)
            }}
            className="group/plot relative isolate min-h-[calc(var(--row-height)*2+11.125rem)] rounded-2xl bg-bed [--pad:calc(var(--plate-inset)+0.375rem)]"
          >
            {/* It also carries the table, and then covers the whole bed. */}
            <span
              aria-hidden="true"
              data-slot="chart-plate"
              data-on={(range && count > 0) || isTable ? "" : undefined}
              style={
                isTable || !range
                  ? undefined
                  : {
                      insetInlineStart: `calc(${place(from)} - 0.375rem)`,
                      insetInlineEnd: `calc(${place(count - to)} - 0.375rem)`,
                    }
              }
              className={cn(
                "absolute inset-(--plate-inset) -z-2 bg-plate shadow-raised opacity-0 data-on:opacity-100 [transition:inset-inline-start_250ms_ease-out,inset-inline-end_250ms_ease-out,opacity_200ms] in-data-pulling:[transition-duration:100ms,100ms,200ms] motion-reduce:[transition:none]",
                corner,
              )}
            >
              {canPull &&
                ["start-0.5", "end-0.5"].map((side) => (
                  <span
                    key={side}
                    className={cn(
                      "absolute inset-y-[42%] w-0.75 rounded-full bg-foreground/25 transition duration-200 group-hover/plot:bg-foreground/45 motion-reduce:transition-none",
                      side,
                      isTable && "opacity-0",
                    )}
                  />
                ))}
            </span>
            {/* On a surface this large, half the light is enough. */}
            <span
              aria-hidden="true"
              data-busy={pending ? "" : undefined}
              className="nacre-wait absolute inset-0 -z-1 rounded-2xl [--nacre:calc(var(--nacre-on-plate)*0.5)]"
            />

            {/* Bands instead of lines say how high a bar is. */}
            <div
              aria-hidden="true"
              className={cn("absolute inset-x-0 top-9.5 bottom-2.5 -z-1", fade, (isTable || !count) && "opacity-0")}
            >
              {Array.from(
                { length: bands },
                (_, band) =>
                  band % 2 === 1 && (
                    <span
                      key={`${step} ${band}`}
                      style={{ bottom: `${(band / bands) * 100}%`, height: `${100 / bands}%` }}
                      className="absolute inset-x-0 bg-foreground/3 transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0"
                    />
                  ),
              )}
            </div>
            <div
              ref={field}
              aria-hidden="true"
              data-slot="chart-bars"
              className={cn(
                "absolute inset-x-(--pad) top-9.5 bottom-2.5 flex",
                fade,
                isTable ? "opacity-0" : pending && "opacity-45",
              )}
            >
              {bars.map((bar, index) => (
                <Bar
                  key={bar.id}
                  bar={bar}
                  isIn={index >= from && index < to}
                  isOver={shown !== undefined && index === over}
                  hasBefore={hasBefore}
                  column={column}
                />
              ))}
            </div>

            <div inert={isTable} className={cn("absolute inset-0", fade, isTable && "opacity-0")}>
              {canPull && (
                <Pull
                  range={[from, to]}
                  onRangeChange={onRangeChange}
                  onRangeCommitted={onRangeCommitted}
                  count={count}
                  labels={labels}
                  place={place}
                  reach={reach}
                  say={(at) => spoken(bars[at])}
                />
              )}
              {children}
            </div>

            <div
              inert={!isTable}
              role="region"
              aria-label={label}
              tabIndex={isTable ? 0 : -1}
              data-slot="chart-table"
              className={cn(
                "absolute inset-(--plate-inset) overflow-y-auto px-1 pb-1 transition duration-200 outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset motion-reduce:transition-none",
                corner,
                !isTable && "opacity-0",
              )}
            >
              <Values
                bars={bars.slice(from, to)}
                format={format}
                formatFull={formatFull}
                labels={labels}
                hasBefore={hasBefore}
              />
            </div>
            <div
              data-slot="chart-empty"
              className={cn(
                "absolute inset-0 grid place-items-center p-(--space-inset) text-center text-pretty text-muted-foreground",
                fade,
                (count > 0 || pending) && "pointer-events-none opacity-0",
              )}
            >
              {count === 0 && !pending && <div>{empty}</div>}
            </div>
          </div>
          {marks.length > 0 && (
            <div
              aria-hidden="true"
              data-slot="chart-marks"
              className={cn(
                "relative col-start-2 h-4 text-xs text-muted-foreground [--pad:calc(var(--plate-inset)+0.375rem)]",
                fade,
                (isTable || !count) && "opacity-0",
              )}
            >
              {marks.map(({ at, label: name }, index) => (
                <span
                  key={name}
                  style={{ insetInlineStart: place(at) }}
                  data-in={range && (marks[index + 1]?.at ?? count) > from && at < to ? "" : undefined}
                  className={cn(
                    "absolute whitespace-nowrap transition-colors duration-200 data-in:text-foreground motion-reduce:transition-none",
                    marks.length > 6 && index % 3 > 0 && "hidden @lg/chart:block",
                  )}
                >
                  {name}
                </span>
              ))}
            </div>
          )}
        </div>
      </figure>
    </Place>
  )
}

interface ValuesProps extends Pick<ChartProps, "bars" | "format" | "labels"> {
  formatFull: (value: number) => string
  hasBefore: boolean
}

/** The same numbers as a table, for whoever wants to read them or cannot see the bars. */
function Values({ bars, format, formatFull, labels, hasBefore }: ValuesProps) {
  const amount = (value: number) => (
    <>
      <span className="@lg/chart:hidden">{format(value)}</span>
      <span className="hidden @lg/chart:inline">{formatFull(value)}</span>
    </>
  )
  return (
    <table className="w-full border-separate border-spacing-0 text-sm">
      <TableHeader className="sticky top-0 z-1 bg-plate">
        <TableRow>
          <TableHead>{labels.bar}</TableHead>
          <TableHead numeric>{labels.now}</TableHead>
          {hasBefore && <TableHead numeric>{labels.before}</TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {bars.map((bar) => (
          <TableRow key={bar.id}>
            <TableHead scope="row" className="whitespace-normal">
              {bar.label}
            </TableHead>
            <TableCell numeric>{amount(bar.value)}</TableCell>
            {hasBefore && <TableCell numeric>{bar.before !== undefined && amount(bar.before)}</TableCell>}
          </TableRow>
        ))}
      </TableBody>
    </table>
  )
}

interface PullProps extends Pick<ChartProps, "onRangeCommitted" | "labels"> {
  range: ChartRange
  onRangeChange: (range: ChartRange) => void
  count: number
  place: (at: number) => string
  /** How far a point is from where reading begins, in bars. */
  reach: (x: number) => number
  /** The value of a bar in words. */
  say: (at: number) => string
}

/** What the plate is pulled with: a thumb at each edge, and between them a hold that moves it as a whole. */
function Pull({ range: [from, to], onRangeChange, onRangeCommitted, count, labels, place, reach, say }: PullProps) {
  const [isHeld, setHeld] = React.useState(false)
  const held = React.useRef<{ at: number; range: ChartRange }>(undefined)
  const slide = (x: number): ChartRange => {
    const {
      at,
      range: [first, end],
    } = held.current!
    const by = Math.min(count - end, Math.max(-first, Math.round(reach(x) - at)))
    return [first + by, end + by]
  }
  const letGo = (next?: ChartRange) => {
    if (!held.current) return
    if (next) onRangeCommitted?.(next)
    else onRangeChange(held.current.range)
    held.current = undefined
    setHeld(false)
  }

  return (
    <>
      <Slider.Root
        value={[from, to]}
        min={0}
        max={count}
        step={1}
        minStepsBetweenValues={1}
        thumbAlignment="center"
        thumbCollisionBehavior="none"
        onValueChange={(next) => onRangeChange([...next] as ChartRange)}
        onValueCommitted={(next) => onRangeCommitted?.([...next] as ChartRange)}
        className="absolute inset-0 rounded-2xl transition-shadow duration-200 has-focus-visible:ring-3 has-focus-visible:ring-ring/50 motion-reduce:transition-none"
      >
        <Slider.Control
          data-slot="chart-control"
          className="absolute inset-0 cursor-ew-resize touch-pan-y px-(--pad) select-none"
        >
          <Slider.Track className="h-full">
            <Slider.Thumb
              index={0}
              aria-label={labels.from}
              getAriaValueText={() => say(from)}
              className="h-full w-6 outline-hidden"
            />
            <Slider.Thumb
              index={1}
              aria-label={labels.to}
              getAriaValueText={() => say(to - 1)}
              className="h-full w-6 outline-hidden"
            />
          </Slider.Track>
        </Slider.Control>
      </Slider.Root>
      {/* The middle of the plate moves it as a whole. */}
      <div
        aria-hidden="true"
        data-slot="chart-hold"
        data-held={isHeld ? "" : undefined}
        style={{
          insetInlineStart: `calc(${place(from)} + 0.75rem)`,
          insetInlineEnd: `calc(${place(count - to)} + 0.75rem)`,
        }}
        className="absolute inset-y-0 cursor-grab touch-pan-y data-held:cursor-grabbing"
        onPointerDown={(event) => {
          if (event.button !== 0) return
          event.currentTarget.setPointerCapture(event.pointerId)
          held.current = { at: reach(event.clientX), range: [from, to] }
          setHeld(true)
        }}
        onPointerMove={(event) => {
          if (!held.current) return
          const next = slide(event.clientX)
          if (next[0] !== from) onRangeChange(next)
        }}
        onPointerUp={(event) => letGo(held.current && slide(event.clientX))}
        onPointerCancel={() => letGo()}
      />
    </>
  )
}

interface BarProps {
  bar: ChartBar
  /** Whether the plate lies under it. */
  isIn: boolean
  /** Whether the pointer is on it. */
  isOver: boolean
  /** Any bar of the chart is compared with something, so all are narrow. */
  hasBefore: boolean
  column: (value: number) => { bottom: string; height: string }
}

/** One bar, before the softer and wider one that it is compared with. */
function Bar({ bar: { value, before }, isIn, isOver, hasBefore, column }: BarProps) {
  return (
    <span
      data-slot="chart-bar"
      data-in={isIn ? "" : undefined}
      data-over={isOver ? "" : undefined}
      className="group/bar relative min-w-0 flex-1 before:absolute before:inset-x-px before:-inset-y-1 before:rounded-sm before:transition-colors before:duration-200 motion-reduce:before:transition-none data-over:before:bg-foreground/6"
    >
      {before !== undefined && (
        <span
          style={column(before)}
          className={cn(
            "absolute inset-x-[max(0.5px,16%)] bg-foreground/9 transition-[bottom,height,background-color] duration-300 ease-out group-data-in/bar:bg-foreground/18 motion-reduce:transition-none",
            before < 0 ? "rounded-b-(--round)" : "rounded-t-(--round)",
          )}
        />
      )}
      <span
        style={column(value)}
        className={cn(
          "absolute mx-auto max-w-6 bg-foreground/30 transition-[bottom,height,background-color] duration-300 ease-out group-data-in/bar:bg-brand motion-reduce:transition-none",
          hasBefore ? "inset-x-[33%]" : "inset-x-[max(1px,14%)]",
          value < 0 ? "rounded-b-(--round)" : "rounded-t-(--round)",
        )}
      />
    </span>
  )
}

interface ChartNoteProps {
  className?: string
  /** The bar it stands over, counted from 0. */
  at: number
  /** Says who noticed something, and where, such as "Your agent noticed something in week 39". */
  label: string
  /** The mark of an agent, unless you pass another. */
  icon?: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** What is worth knowing, and what can be done about it. */
  children: React.ReactNode
}

/** A mark over one bar that opens what is worth knowing about it. */
function ChartNote({ className, at, label, icon = <BotIcon />, open, onOpenChange, children }: ChartNoteProps) {
  const place = React.useContext(Place)
  if (!place) throw new Error("ChartNote must be inside Chart.")
  return (
    <span
      data-slot="chart-note"
      style={{ insetInlineStart: place(at + 0.5) }}
      className={cn("absolute top-2 -translate-x-1/2 rtl:translate-x-1/2", className)}
    >
      <Popover open={open} onOpenChange={onOpenChange}>
        <PopoverTrigger
          aria-label={label}
          className="grid size-6 cursor-default place-items-center rounded-full bg-brand text-brand-foreground transition duration-200 outline-hidden hover:scale-110 focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none starting:scale-50 starting:opacity-0 [&_svg]:size-4"
        >
          {icon}
        </PopoverTrigger>
        <PopoverContent side="top" aria-label={label} data-slot="chart-note-content" className="w-80 gap-3">
          {children}
        </PopoverContent>
      </Popover>
    </span>
  )
}

export { Chart, type ChartBar, type ChartLabels, ChartNote, type ChartRange }
