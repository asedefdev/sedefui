"use client"

import * as React from "react"
import { useDirection } from "@base-ui/react/direction-provider"
import { Slider as SliderPrimitive } from "@base-ui/react/slider"
import { cn } from "cn"

import { clamp } from "@/registry/sedef/lib/draw"
import { passLight } from "@/registry/sedef/lib/motion"
import { plateCorner } from "@/registry/sedef/lib/plate"
import { usePull } from "@/registry/sedef/lib/pull"
import { useFieldValue } from "@/registry/sedef/lib/use-field-value"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

/** The two ends of a range. */
type SliderRange = [from: number, to: number]
/** A place on the scale that means something. A pull stops there. */
interface SliderMark {
  value: number
  label: string
}

type SliderProps<Value extends number | SliderRange = number> = {
  /** A number, or two of them for a range. */
  value?: Value
  defaultValue?: Value
  onValueChange?: (value: Value extends number ? number : SliderRange) => void
  /** Called once when a pull ends or a key was pressed, for what is too slow to follow every step. */
  onValueCommitted?: (value: Value extends number ? number : SliderRange) => void
  min?: number
  max?: number
  /** What an arrow key changes it by. With Shift, ten of them. */
  step?: number
  /** Writes a value, such as "€12,500". */
  format?: (value: number) => string
  /** Places that mean something, such as the limit of each role. A pull stops at them, and their names stand below. */
  marks?: readonly SliderMark[]
  /** How many there are on each part of the scale, from the lowest to the highest. Drawn above it. */
  bars?: readonly number[]
  name?: string
  disabled?: boolean
  id?: string
  className?: string
  "aria-label"?: string
  "aria-labelledby"?: string
} & (Value extends number
  ? { labels?: undefined; minStepsBetweenValues?: undefined }
  : {
      /** Name the two ends, such as "From" and "To". */
      labels: { from: string; to: string }
      /** How far the ends stay apart, in steps. Without it, just so far that both can still be taken. */
      minStepsBetweenValues?: number
    })

/** How near a mark a pull has to come to stop there, as a share of the scale. */
const near = 0.022

interface Name {
  /** Its middle, from the start of the scale, in pixels. */
  at: number
  row: number
}
/**
 * Moves names apart that would lie on each other, each as little as possible, and none past an end of the scale.
 * ats are the places they belong to, from the first to the last.
 */
function spread(ats: number[], widths: number[], room: number) {
  // Names that touch go on as one block, whose place is the middle of what each of its names wants.
  const blocks: { names: number[]; start: number; width: number }[] = []
  const settle = (names: number[]) => {
    let [wanted, width] = [0, 0]
    for (const name of names) {
      wanted += ats[name]! - width - widths[name]! / 2
      width += widths[name]!
    }
    return { names, width, start: clamp(wanted / names.length, 0, Math.max(0, room - width)) }
  }
  for (const name of ats.keys()) {
    let block = settle([name])
    while (blocks.length && blocks.at(-1)!.start + blocks.at(-1)!.width > block.start)
      block = settle([...blocks.pop()!.names, ...block.names])
    blocks.push(block)
  }
  return blocks.flatMap(({ names, start }) => {
    let edge = start
    return names.map((name) => {
      edge += widths[name]!
      return edge - widths[name]! / 2
    })
  })
}
/** Where the names of the marks stand: in one row if each still reaches its own mark there, or else in two or three. */
function useNames(shares: number[], key: string) {
  const line = React.useRef<HTMLDivElement>(null)
  const [names, setNames] = React.useState<Name[]>([])
  const latest = React.useRef(shares)
  React.useLayoutEffect(() => {
    latest.current = shares
  })
  React.useLayoutEffect(() => {
    const element = line.current
    if (!element) return
    const measure = () => {
      const [room, shares] = [element.clientWidth, latest.current]
      const thumb = element.querySelector<HTMLElement>("[data-size]")!.offsetWidth
      const widths = [...element.querySelectorAll("button")].map((button) => {
        // The words as they are written, also where they are cut now. The one that is reached is a little wider.
        const words = document.createRange()
        words.selectNodeContents(button)
        return Math.min(room, Math.ceil(words.getBoundingClientRect().width * 1.06) + 10)
      })
      const ats = shares.map((share) => thumb / 2 + (room - thumb) * share)
      // Marks may be given in any order.
      const order = [...ats.keys()].sort((a, b) => ats[a]! - ats[b]!)
      const lay = (rows: number): Name[] => {
        const all: Name[] = []
        for (let row = 0; row < rows; row++) {
          const own = order.filter((_, index) => index % rows === row)
          const places = spread(
            own.map((one) => ats[one]!),
            own.map((one) => widths[one]!),
            room,
          )
          for (const [index, one] of own.entries()) all[one] = { at: Math.round(places[index]!), row }
        }
        return all
      }
      const isFine = (all: Name[]) =>
        all.every(({ at }, index) => {
          const half = widths[index]! / 2
          return Math.abs(at - ats[index]!) <= half - 4 && at - half >= -1 && at + half <= room + 1
        })
      const next = [1, 2].map(lay).find(isFine) ?? lay(3)
      setNames((old) => (JSON.stringify(old) === JSON.stringify(next) ? old : next))
    }
    measure()
    const size = new ResizeObserver(measure)
    size.observe(element)
    void document.fonts.ready.then(measure)
    return () => size.disconnect()
  }, [key])
  return [line, names] as const
}

/** A value that is felt out by pulling it. Give it two numbers for a range, which is also pulled by its middle. */
function Slider<Value extends number | SliderRange = number>({
  value: given,
  defaultValue,
  onValueChange,
  onValueCommitted,
  min = 0,
  max = 100,
  step = 1,
  format = String,
  marks = [],
  bars,
  name,
  disabled,
  id,
  className,
  labels,
  minStepsBetweenValues,
  "aria-label": label,
  "aria-labelledby": labelledBy,
}: SliderProps<Value>) {
  const isRtl = useDirection() === "rtl"
  const root = React.useRef<HTMLDivElement>(null)
  const thumb = React.useRef<HTMLDivElement>(null)
  /** The mark that the pull stands at. Light passes once when it gets there. */
  const caught = React.useRef<number>(undefined)
  const pull = usePull()
  const [isPulled, setPulled] = React.useState(false)
  const [known, change] = useFieldValue<number | SliderRange>(
    root,
    given,
    defaultValue,
    onValueChange as ((value: number | SliderRange) => void) | undefined,
  )
  const isRange = Array.isArray(given ?? defaultValue)
  const value = known ?? (isRange ? ([min, max] as SliderRange) : min)
  const [from, to] = typeof value === "number" ? [min, value] : value
  const latest = React.useRef(value)
  // Tenths added up leave crumbs, and nobody wants to be handed 0.30000000000000004.
  const tidy = (at: number) => Number(at.toFixed(10))
  const put = (next: number | SliderRange) => {
    latest.current = next
    change(next)
  }
  const commit = () => onValueCommitted?.(latest.current as never)

  const span = max - min
  const shareOf = (at: number) => clamp((at - min) / span, 0, 1)
  const place = (at: number) => `calc(var(--thumb) / 2 + (100% - var(--thumb)) * ${shareOf(at)})`
  const stepsOf = (part: number) => Math.round((part * span) / step) * step
  const apart = (minStepsBetweenValues ?? Math.ceil((0.04 * span) / step)) * step
  // As wide as the longest value, so that it stays the same while the value changes.
  const letters = Math.max(...[min, min + step, max].map((one) => format(one).length))
  const inside = marks.findLast((mark) => to >= mark.value)
  const most = Math.max(1, ...(bars ?? []))

  const [line, names] = useNames(
    marks.map((mark) => shareOf(mark.value)),
    JSON.stringify([marks, min, max, letters]),
  )
  /** The keyboard goes step by step. Only a pull stops at a mark. */
  const caughtAt = (next: number) => {
    const at = marks.find((mark) => Math.abs(mark.value - next) / span < near)?.value
    if (at !== undefined && at !== caught.current && thumb.current) passLight(thumb.current)
    caught.current = at
    return at ?? next
  }
  const valueText = (_: string, at: number) =>
    [format(at), marks.findLast((mark) => at >= mark.value)?.label].filter(Boolean).join(", ")
  /** A name may be as wide as the way to its nearest neighbor, or to the end. */
  const room = (index: number) => {
    const at = shareOf(marks[index]!.value)
    const ways = [marks[index - 1], marks[index + 1]].flatMap((mark) =>
      mark ? [`(100% - var(--thumb)) * ${Math.abs(shareOf(mark.value) - at)}`] : [],
    )
    const ends = [at, 1 - at].map((way) => `var(--thumb) + (100% - var(--thumb)) * ${way * 2}`)
    return `min(${[...ways, ...ends].join(", ")})`
  }

  const pullMiddle = (event: React.PointerEvent<HTMLElement>) => {
    // Not a press on the track, which would bring the nearer end here.
    event.stopPropagation()
    if (disabled) return
    const track = event.currentTarget.parentElement!
    const width = track.offsetWidth - thumb.current!.offsetWidth
    pull(event, {
      isPull: (x) => Math.abs(x) >= 2 || undefined,
      onPull: (x) => {
        setPulled(true)
        const start = clamp(from + stepsOf((isRtl ? -x : x) / width), min, max - (to - from))
        put([tidy(start), tidy(start + to - from)])
      },
      onEnd: (isMeant) => {
        setPulled(false)
        if (isMeant) commit()
        else put([from, to])
      },
    })
  }

  return (
    <div
      ref={root}
      data-slot="slider"
      style={
        { "--thumb": isRange ? "1rem" : `calc(var(--text-sm) * ${letters * 0.64} + 1.75rem)` } as React.CSSProperties
      }
      className={cn(
        "w-full min-w-0 transition-opacity duration-200 motion-reduce:transition-none",
        disabled && "opacity-50",
        className,
      )}
    >
      {bars && (
        <div
          aria-hidden="true"
          data-slot="slider-bars"
          className="mx-(--plate-inset) mb-1 flex h-16 items-end gap-px"
          style={{ paddingInline: "calc(var(--thumb) / 2)" }}
        >
          {bars.map((bar, index) => {
            const at = min + ((index + 0.5) / bars.length) * span
            return (
              <span
                key={index}
                data-in={at >= from && at <= to ? "" : undefined}
                style={{ height: bar > 0 ? `${Math.max(2, (bar / most) * 100)}%` : 0 }}
                className="min-w-0 flex-1 rounded-t-[2px] bg-foreground/12 transition-[height,background-color] duration-200 data-in:bg-foreground/60 motion-reduce:transition-none"
              />
            )
          })}
        </div>
      )}
      <SliderPrimitive.Root
        id={id}
        name={name}
        value={value}
        min={min}
        max={max}
        step={step}
        largeStep={step * 10}
        disabled={disabled}
        thumbAlignment="edge"
        thumbCollisionBehavior="none"
        minStepsBetweenValues={isRange ? Math.round(apart / step) : undefined}
        aria-label={isRange ? label : undefined}
        aria-labelledby={labelledBy}
        onValueChange={(next, { reason, activeThumbIndex }) => {
          const isStep = reason === "keyboard" || reason === "input-change"
          if (typeof next === "number") return put(isStep ? next : caughtAt(next))
          const ends = [...next] as SliderRange
          if (!isStep) {
            const at = caughtAt(ends[activeThumbIndex]!)
            const other = ends[1 - activeThumbIndex]!
            if (activeThumbIndex ? at - other >= apart : other - at >= apart) ends[activeThumbIndex] = at
          }
          put(ends)
        }}
        onValueCommitted={commit}
      >
        <SliderPrimitive.Control
          className={cn(
            "relative flex w-full cursor-default touch-pan-y items-center rounded-lg bg-bed p-(--plate-inset) select-none",
            isRange ? "h-(--control-height-sm)" : "h-(--control-height)",
          )}
        >
          <SliderPrimitive.Track className="relative h-full w-full">
            {marks.map((mark) => (
              <span
                key={mark.value}
                data-slot="slider-mark"
                aria-hidden="true"
                style={{ insetInlineStart: place(mark.value) }}
                className="absolute top-1/2 size-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground/35 rtl:translate-x-1/2"
              />
            ))}
            {isRange && (
              <span
                data-slot="slider-range"
                data-pulled={isPulled ? "" : undefined}
                style={{
                  insetInlineStart: `calc((100% - var(--thumb)) * ${shareOf(from)})`,
                  insetInlineEnd: `calc((100% - var(--thumb)) * ${1 - shareOf(to)})`,
                }}
                onPointerDown={pullMiddle}
                className={cn(
                  "absolute inset-y-0 bg-plate shadow-raised transition-shadow duration-200 data-pulled:cursor-grabbing data-pulled:shadow-lifted motion-reduce:transition-none",
                  !disabled && "cursor-grab",
                  plateCorner,
                )}
              />
            )}
            {isRange ? (
              [0, 1].map((index) => (
                <SliderPrimitive.Thumb
                  key={index}
                  ref={index ? undefined : thumb}
                  index={index}
                  aria-label={index ? labels?.to : labels?.from}
                  getAriaValueText={valueText}
                  className="group/end flex h-full w-(--thumb) cursor-ew-resize items-center justify-center rounded-full outline-hidden transition-shadow duration-200 has-focus-visible:ring-2 has-focus-visible:ring-ring motion-reduce:transition-none"
                >
                  <span className="h-2/5 w-0.5 rounded-full bg-foreground/35 transition-[height,background-color] duration-200 group-hover/end:bg-foreground group-data-dragging/end:h-3/5 group-data-dragging/end:bg-foreground motion-reduce:transition-none" />
                </SliderPrimitive.Thumb>
              ))
            ) : (
              <SliderPrimitive.Thumb
                ref={thumb}
                data-slot="slider-thumb"
                aria-label={label}
                getAriaValueText={valueText}
                className="nacre flex h-full w-(--thumb) cursor-grab items-center justify-center rounded-md bg-plate text-sm font-medium whitespace-nowrap shadow-raised transition-shadow duration-200 outline-hidden has-focus-visible:ring-2 has-focus-visible:ring-ring data-disabled:cursor-default data-dragging:cursor-grabbing data-dragging:shadow-lifted motion-reduce:transition-none"
              >
                <RollingNumber>{format(to)}</RollingNumber>
              </SliderPrimitive.Thumb>
            )}
          </SliderPrimitive.Track>
        </SliderPrimitive.Control>
      </SliderPrimitive.Root>
      {marks.length > 0 && (
        <div
          ref={line}
          data-slot="slider-names"
          style={{ height: `${Math.max(0, ...names.map(({ row }) => row)) + 1}lh` }}
          className="relative mx-(--plate-inset) mt-1.5 text-xs text-muted-foreground"
        >
          <span data-size="" aria-hidden="true" className="invisible absolute w-(--thumb)" />
          {marks.map((mark, index) => (
            <button
              key={mark.value}
              type="button"
              // The keyboard has the slider itself.
              tabIndex={-1}
              disabled={disabled}
              title={mark.label}
              data-on={!isRange && mark === inside ? "" : undefined}
              style={
                names[index]
                  ? { insetInlineStart: names[index].at, top: `${names[index].row}lh`, maxWidth: "100%" }
                  : { insetInlineStart: place(mark.value), maxWidth: room(index) }
              }
              onClick={() => {
                if (!isRange) put(mark.value)
                // The nearer end goes there.
                else if (Math.abs(mark.value - from) < Math.abs(mark.value - to))
                  put([tidy(Math.min(mark.value, to - apart)), to])
                else put([from, tidy(Math.max(mark.value, from + apart))])
                commit()
              }}
              className="absolute -translate-x-1/2 cursor-default truncate rounded-full px-1 transition-colors duration-200 outline-hidden hover:text-foreground data-on:font-medium data-on:text-foreground motion-reduce:transition-none rtl:translate-x-1/2"
            >
              {mark.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export { Slider, type SliderMark, type SliderProps, type SliderRange }
