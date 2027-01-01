"use client"

import * as React from "react"
import { cn } from "cn"

import { along, clamp, line, type Point, useGlide } from "@/registry/sedef/lib/draw"
import { ArrowDownIcon, ArrowUpIcon } from "@/registry/sedef/lib/icons"
import { still } from "@/registry/sedef/lib/motion"
import { Plate, plateCorner, pressRow } from "@/registry/sedef/lib/plate"
import { rove } from "@/registry/sedef/lib/rove"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

/** One line of the table. */
interface TrendRow {
  id: string
  name: string
  /** From the oldest to the newest, one for each step. */
  values: number[]
  /** What happened, in one or two sentences. */
  note?: string
}
interface TrendCellProps extends Omit<React.ComponentProps<"svg">, "values"> {
  /** From the oldest to the newest. */
  values: number[]
}
interface TrendTableProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Names the list, such as "Cost by kind". */
  label: string
  rows: TrendRow[]
  /** What each value is called, such as "January". */
  steps: string[]
  format: (value: number) => string
  locale: string
  /** The id of the row that is drawn large. The first one without it. */
  value?: string
  onValueChange: (id: string) => void
  /** New numbers are on their way. */
  pending?: boolean
  /** Stands there when there are no rows. */
  empty?: React.ReactNode
}

const most = 48
/** A cell has room for some fifty points. From each stretch it takes the one that is farthest from the middle, so that no peak is lost. */
function thin(values: number[]) {
  if (values.length <= most * 2) return values
  const size = values.length / most
  return Array.from({ length: most }, (_, index) => {
    const part = values.slice(Math.floor(index * size), Math.floor((index + 1) * size))
    const middle = part.reduce((sum, one) => sum + one, 0) / part.length
    return part.reduce((far, one) => (Math.abs(one - middle) > Math.abs(far - middle) ? one : far))
  })
}
const reach = (values: number[]) => {
  const low = values.reduce((a, b) => Math.min(a, b), Infinity)
  return { low, span: values.reduce((a, b) => Math.max(a, b), -Infinity) - low }
}
/** Something that never changes lies in the middle. */
const height = (value: number, { low, span }: ReturnType<typeof reach>) =>
  span ? 100 - ((value - low) / span) * 100 : 50
function shape(values: number[]): Point[] {
  const size = reach(values)
  const last = values.length - 1
  if (last === 0) return [0, 100].map((x) => [x, 50])
  return values.map((value, index) => [(index / last) * 100, height(value, size)])
}

/** A line the size of a cell. It has no scale: it says which way, and the number beside it says how much. */
function TrendCell({ values, className, ...props }: TrendCellProps) {
  const path = React.useMemo(() => line(shape(thin(values))), [values])
  return (
    <svg
      data-slot="trend-cell"
      aria-hidden="true"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className={cn("h-5 w-20 overflow-visible fill-none stroke-foreground rtl:-scale-x-100", className)}
      {...props}
    >
      <path
        d={path}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

/** A short table with a line in every row. The line of the chosen row leaves its cell and becomes the large one, so nobody looks for it. */
function TrendTable({
  className,
  label,
  rows,
  steps,
  format,
  locale,
  value,
  onValueChange,
  pending = false,
  empty,
  ...props
}: TrendTableProps) {
  const [over, setOver] = React.useState<number>()
  const root = React.useRef<HTMLDivElement>(null)
  const large = React.useRef<SVGSVGElement>(null)
  const row = rows.find(({ id }) => id === value) ?? rows[0]
  const last = Math.max(0, steps.length - 1)
  const place = Math.min(over ?? last, last)
  const across = last ? (place / last) * 100 : 100
  const size = reach(row?.values ?? [0])
  const [dot] = useGlide([height(row?.values[place] ?? 0, size)], over === undefined ? 320 : 120)

  const choose = (id: string) => {
    if (id === row!.id) return
    onValueChange(id)
    if (still()) return
    const cell = [...root.current!.querySelectorAll<SVGElement>("[data-cell]")].find((one) => one.dataset.cell === id)!
    const [from, to] = [cell.getBoundingClientRect(), large.current!.getBoundingClientRect()]
    // From the size and place of the cell to its own.
    large.current!.animate(
      [
        {
          translate: `${from.left + from.width / 2 - to.left - to.width / 2}px ${from.top + from.height / 2 - to.top - to.height / 2}px`,
          scale: `${from.width / to.width} ${from.height / to.height}`,
        },
        { translate: "0 0", scale: "1 1" },
      ],
      { duration: 420, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
    )
  }
  return (
    <div
      ref={root}
      data-slot="trend-table"
      aria-busy={pending || undefined}
      className={cn("@container/trends text-sm", className)}
      {...props}
    >
      {row ? (
        <div className="grid gap-(--space-section) @3xl/trends:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="max-h-[calc(var(--row-height)*12+2*var(--plate-inset))] self-start overflow-y-auto overscroll-contain rounded-2xl bg-bed">
            <div role="radiogroup" aria-label={label} onKeyDown={rove} className="relative isolate p-(--plate-inset)">
              <span
                aria-hidden="true"
                data-busy={pending ? "" : undefined}
                className="nacre-wait absolute inset-0 -z-2 rounded-2xl [--nacre:calc(var(--nacre-on-plate)*0.5)]"
              />
              <Plate under="[data-checked]" />
              {rows.map((one) => {
                const isOn = one === row
                const [first, now] = [one.values[0] ?? 0, one.values.at(-1) ?? 0]
                const change = first ? (now - first) / Math.abs(first) : 0
                const Arrow = change < 0 ? ArrowDownIcon : ArrowUpIcon
                const percent = (options?: Intl.NumberFormatOptions) =>
                  new Intl.NumberFormat(locale, { style: "percent", ...options })
                return (
                  <button
                    key={one.id}
                    type="button"
                    role="radio"
                    data-one=""
                    aria-checked={isOn}
                    data-checked={isOn ? "" : undefined}
                    tabIndex={isOn ? 0 : -1}
                    onClick={() => choose(one.id)}
                    className={cn(
                      "grid h-(--row-height) w-full @max-[13rem]/trends:h-auto @max-[13rem]/trends:min-h-(--row-height) @max-[13rem]/trends:grid-cols-[minmax(0,1fr)_auto] @max-[13rem]/trends:gap-y-1 @max-[13rem]/trends:py-2 grid-cols-[minmax(0,1fr)_auto_3.5rem] items-center gap-3 px-3 text-start @md/trends:grid-cols-[minmax(0,1fr)_auto_4.5rem_3.5rem]",
                      pressRow,
                      plateCorner,
                    )}
                  >
                    <span className="truncate @max-[13rem]/trends:col-span-full">{one.name}</span>
                    <TrendCell
                      data-cell={one.id}
                      values={one.values}
                      className={cn(
                        "w-14 transition-opacity duration-300 motion-reduce:transition-none @md/trends:w-20",
                        isOn && "opacity-20",
                      )}
                    />
                    <RollingNumber className="truncate text-end @max-md/trends:sr-only">{format(now)}</RollingNumber>
                    <span className="flex items-center justify-end gap-1 text-muted-foreground">
                      <span className="sr-only">{percent({ signDisplay: "exceptZero" }).format(change)}</span>
                      <Arrow aria-hidden="true" className={cn("size-3", !change && "opacity-0")} />
                      <RollingNumber aria-hidden="true">{percent().format(Math.abs(change))}</RollingNumber>
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
          <div
            className={cn(
              "flex min-w-0 flex-col gap-(--space-stack) transition-opacity duration-200 motion-reduce:transition-none",
              pending && "opacity-45",
            )}
          >
            <div className="flex items-end justify-between gap-4 @max-[13rem]/trends:flex-col @max-[13rem]/trends:items-start @max-[13rem]/trends:gap-1">
              <p className="min-w-0">
                <RollingNumber className="block truncate font-medium">{row.name}</RollingNumber>
                <RollingNumber className="block truncate text-muted-foreground">{steps[place]}</RollingNumber>
              </p>
              <RollingNumber className="text-3xl font-medium tracking-tight">
                {format(row.values[place] ?? 0)}
              </RollingNumber>
            </div>
            <div
              aria-hidden="true"
              onPointerMove={(event) =>
                setOver(clamp(Math.round(along(event.currentTarget, event.clientX) * last), 0, last))
              }
              onPointerLeave={() => setOver(undefined)}
              onPointerCancel={() => setOver(undefined)}
              className="relative my-3 min-h-44 flex-1"
            >
              <svg
                ref={large}
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 z-1 size-full overflow-visible fill-none stroke-foreground"
              >
                <path
                  d={line(shape(row.values))}
                  strokeWidth="2.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                  className="origin-center rtl:-scale-x-100"
                />
              </svg>
              <span
                key={row.id}
                style={{ insetInlineStart: `${across}%`, top: `${dot}%` }}
                className="absolute -ms-1.5 -mt-1.5 size-3 rounded-full bg-foreground shadow-[0_0_0_4px_var(--card)] [transition:inset-inline-start_100ms_ease-out,opacity_200ms_300ms] motion-reduce:[transition:none] starting:opacity-0"
              />
            </div>
            <div aria-hidden="true" className="flex justify-between text-xs text-muted-foreground">
              <span>{steps[0]}</span>
              <span>{steps.at(-1)}</span>
            </div>
            <p className="min-h-[2lh] text-pretty text-muted-foreground">
              <RollingNumber>{row.note}</RollingNumber>
            </p>
          </div>
        </div>
      ) : (
        <div className="relative isolate grid min-h-44 place-items-center overflow-hidden rounded-2xl bg-bed p-(--space-inset) text-center text-pretty text-muted-foreground">
          <span
            aria-hidden="true"
            data-busy={pending ? "" : undefined}
            className="nacre-wait absolute inset-0 -z-1 rounded-2xl [--nacre:calc(var(--nacre-on-plate)*0.5)]"
          />
          {!pending && <div>{empty}</div>}
        </div>
      )}
    </div>
  )
}

export { TrendCell, TrendTable, type TrendCellProps, type TrendRow, type TrendTableProps }
