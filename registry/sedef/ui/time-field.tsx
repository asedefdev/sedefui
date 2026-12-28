"use client"

import * as React from "react"
import { useDirection } from "@base-ui/react/direction-provider"
import { Field as FieldPrimitive } from "@base-ui/react/field"
import { cn } from "cn"

import { passLight, smoothText } from "@/registry/sedef/lib/motion"
import { minuteOf, readTime, sayRange, sayTime, snap, timeOf, timesOf } from "@/registry/sedef/lib/time"
import { useFieldValue } from "@/registry/sedef/lib/use-field-value"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

/** Something that already takes time. */
interface TimeFieldBusy {
  start: string
  end: string
  label: string
}

type TimeFieldProps = {
  /** One time, "09:00", or with range "09:00/10:30". An empty text means none. */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  name?: string
  /** The part of the day the field shows, such as "08:00". A time outside is still taken, and the field makes room for it. */
  start?: string
  end?: string
  /** Minutes a pull and the arrow keys change it by. */
  step?: number
  /** Such as "tr-TR". It decides how a time is written. */
  locale: string
  disabled?: boolean
  id?: string
  className?: string
  "aria-label"?: string
} & (
  | { range?: false; startLabel?: undefined; endLabel?: undefined }
  | { range: true; /** Names the first of the two times, such as "From". */ startLabel: string; endLabel: string }
) &
  (
    | { busy?: undefined; statusLabel?: (minutes: number) => string }
    | {
        /** It lies in the field, so a clash shows before the choice is made. */
        busy: readonly TimeFieldBusy[]
        /** Says how long it takes, or what is at the same time. Color alone does not say it. */
        statusLabel: (minutes: number, clash?: { label: string; range: string }) => string
      }
  )

type Edge = "move" | "from" | "to"

/** A time that is typed, or pulled over the day. */
function TimeField({
  value: given,
  defaultValue,
  onValueChange,
  name,
  range = false,
  startLabel,
  endLabel,
  busy: taken = [],
  statusLabel,
  start = "08:00",
  end = "20:00",
  step = 15,
  locale,
  disabled,
  id,
  className,
  "aria-label": label,
}: TimeFieldProps) {
  const isRtl = useDirection() === "rtl"
  const root = React.useRef<HTMLDivElement>(null)
  const track = React.useRef<HTMLDivElement>(null)
  const plate = React.useRef<HTMLSpanElement>(null)
  const pull = React.useRef<{ x: number; from: number; to: number; edge: Edge; stop?: number }>(undefined)
  const [isPulled, setIsPulled] = React.useState(false)
  const startId = React.useId()
  const endId = React.useId()
  const [known, change] = useFieldValue(root, given, defaultValue, onValueChange)
  const times = timesOf(known)
  const isEmpty = times === undefined
  const from = times?.from ?? minuteOf(start)
  const to = range ? (times?.to ?? Math.min(1440, from + 60)) : from
  const [low, high] = [
    Math.min(minuteOf(start), Math.floor(from / 60) * 60),
    Math.max(minuteOf(end), Math.ceil(to / 60) * 60),
  ]
  const share = (minute: number) => ((Math.min(high, Math.max(low, minute)) - low) / (high - low)) * 100
  const busy = taken.map((one) => ({ label: one.label, from: minuteOf(one.start), to: minuteOf(one.end) }))
  const over = isEmpty
    ? []
    : busy.filter((one) => (range ? one.from < to && one.to > from : one.from <= from && one.to > from))
  const light = () => {
    if (plate.current) passLight(plate.current)
  }
  const set = (from: number, to: number) => {
    const next = range ? `${timeOf(from)}/${timeOf(to)}` : timeOf(Math.min(from, 1439))
    if (next !== known) change(next)
  }

  const down = (event: React.PointerEvent) => {
    if (disabled || event.button !== 0) return
    event.preventDefault()
    const box = track.current!.getBoundingClientRect()
    const at = low + ((isRtl ? box.right - event.clientX : event.clientX - box.left) / box.width) * (high - low)
    const reach = ((high - low) / track.current!.offsetWidth) * 7
    const length = to - from
    let [edge, first]: [Edge, number] = ["move", from]
    if (range && !isEmpty && Math.abs(at - to) < reach && at > (from + to) / 2) edge = "to"
    else if (range && !isEmpty && Math.abs(at - from) < reach) edge = "from"
    else if (isEmpty || at < from - reach || at > to + reach) {
      // It comes to where the press is.
      first = Math.max(low, Math.min(high - length, snap(at - length / 2, step)))
      set(first, first + length)
      light()
    }
    pull.current = { x: event.clientX, from: first, to: first + length, edge }
    track.current!.setPointerCapture(event.pointerId)
  }
  const move = (event: React.PointerEvent) => {
    const was = pull.current
    if (!was || (!isPulled && Math.abs(event.clientX - was.x) < 3)) return
    setIsPulled(true)
    const by = ((event.clientX - was.x) * (isRtl ? -1 : 1) * (high - low)) / track.current!.offsetWidth
    const length = was.to - was.from
    // The end of something busy holds on a little, and light says so.
    const stops = busy.flatMap((one) => [one.from, one.to])
    const near = (minute: number) => stops.find((stop) => Math.abs(stop - minute) < step * 0.8)
    let next = { from: was.from, to: was.to }
    if (was.edge === "to")
      next.to = Math.min(high, Math.max(was.from + step, near(was.to + by) ?? snap(was.to + by, step)))
    else if (was.edge === "from")
      next.from = Math.max(low, Math.min(was.to - step, near(was.from + by) ?? snap(was.from + by, step)))
    else {
      const [head, tail] = [near(was.from + by), range ? near(was.to + by) : undefined]
      const from = Math.max(
        low,
        Math.min(high - length, head ?? (tail === undefined ? snap(was.from + by, step) : tail - length)),
      )
      next = { from, to: from + length }
    }
    const stop = stops.find((one) => one === next.from || (range && one === next.to))
    if (stop !== undefined && stop !== was.stop) light()
    was.stop = stop
    set(next.from, next.to)
  }
  const up = () => {
    pull.current = undefined
    setIsPulled(false)
  }

  return (
    <FieldPrimitive.Control
      id={id}
      name={name}
      disabled={disabled}
      aria-label={label}
      value={times ? known : ""}
      render={(props) => {
        const {
          name: fieldName,
          value: text,
          defaultValue: _,
          onChange: __,
          ref,
          ...field
        } = props as React.ComponentProps<"input">
        // With two times, each name needs both parts: what the field is, and which end of it.
        const names = label ? undefined : field["aria-labelledby"]
        const both = (id: string, part: string) =>
          label ? { "aria-label": `${label}, ${part}` } : { "aria-labelledby": names ? `${names} ${id}` : id }
        return (
          <div
            ref={root}
            role={range ? "group" : undefined}
            aria-label={range ? label : undefined}
            aria-labelledby={range ? names : undefined}
            data-slot="time-field"
            className={cn("flex w-full min-w-0 flex-col gap-1.5 text-sm", className)}
          >
            <div
              data-slot="time-field-bed"
              className="well [--well:color-mix(in_srgb,var(--plate)_25%,transparent)] relative isolate flex h-(--control-height) min-w-0 items-center rounded-lg text-foreground has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-50 "
            >
              <span className="flex h-full shrink-0 items-center ps-(--control-padding)">
                {range && (
                  <span hidden id={startId}>
                    {startLabel}
                  </span>
                )}
                <Typed
                  {...field}
                  {...(range && both(startId, startLabel!))}
                  ref={ref}
                  minute={times?.from}
                  locale={locale}
                  step={step}
                  onMinuteChange={(next) => {
                    set(next, range ? Math.min(1440, Math.max(next + step, next + to - from)) : next)
                    light()
                  }}
                />
                {range && (
                  <>
                    <span aria-hidden="true" className="px-1 text-muted-foreground">
                      –
                    </span>
                    <span hidden id={endId}>
                      {endLabel}
                    </span>
                    <Typed
                      {...both(endId, endLabel!)}
                      aria-describedby={field["aria-describedby"]}
                      aria-invalid={field["aria-invalid"]}
                      disabled={field.disabled}
                      minute={times?.to}
                      locale={locale}
                      step={step}
                      // Midnight is the end of this day, and not its beginning.
                      onMinuteChange={(typed) => {
                        const next = typed || 1440
                        set(next > from ? from : Math.max(0, next - (to - from)), Math.max(step, next))
                        light()
                      }}
                    />
                  </>
                )}
              </span>
              <div
                ref={track}
                aria-hidden="true"
                data-slot="time-field-track"
                data-pulled={isPulled ? "" : undefined}
                onPointerDown={down}
                onPointerMove={move}
                onPointerUp={up}
                onPointerCancel={up}
                className={cn(
                  "group/track relative isolate me-(--plate-inset) ms-3 h-[calc(100%-2*var(--plate-inset))] min-w-0 flex-1 touch-pan-y select-none",
                  !disabled && "cursor-ew-resize",
                )}
              >
                {Array.from({ length: Math.max(0, Math.ceil((high - low) / 60) - 1) }, (_, index) => {
                  const hour = Math.floor(low / 60) + index + 1
                  return (
                    <span
                      key={hour}
                      className={cn(
                        "absolute top-1/2 size-[3px] -translate-1/2 rounded-full bg-foreground rtl:translate-x-1/2",
                        hour % 3 === 0 ? "opacity-45" : "opacity-15",
                      )}
                      style={{ insetInlineStart: `${share(hour * 60)}%` }}
                    />
                  )
                })}
                {busy.map((one) => (
                  <span
                    key={`${one.label} ${one.from}`}
                    title={`${one.label}, ${sayRange(one.from, one.to, locale)}`}
                    data-over={over.includes(one) ? "" : undefined}
                    className="absolute inset-y-[22%] rounded-[5px] bg-foreground/14 transition-colors duration-200 data-over:z-1 data-over:bg-warning/45 motion-reduce:transition-none"
                    style={{ insetInlineStart: `${share(one.from)}%`, insetInlineEnd: `${100 - share(one.to)}%` }}
                  />
                ))}
                <span
                  ref={plate}
                  data-slot="time-field-plate"
                  data-pulled={isPulled ? "" : undefined}
                  data-empty={isEmpty ? "" : undefined}
                  className="nacre glide absolute inset-y-0 rounded-md bg-plate shadow-raised data-empty:opacity-0 data-pulled:duration-75!"
                  style={
                    range
                      ? { insetInlineStart: `${share(from)}%`, insetInlineEnd: `${100 - share(to)}%` }
                      : {
                          insetInlineStart: `calc(${share(from)}% - 5px)`,
                          insetInlineEnd: `calc(${100 - share(from)}% - 5px)`,
                        }
                  }
                >
                  {(range ? ["start-[3px]", "end-[3px]"] : ["start-1"]).map((side) => (
                    <span
                      key={side}
                      className={cn(
                        "absolute top-1/2 h-2/5 w-0.5 -translate-y-1/2 rounded-full bg-foreground/25 transition-colors duration-200 group-hover/track:bg-foreground/60 group-data-pulled/track:bg-foreground motion-reduce:transition-none",
                        side,
                      )}
                    />
                  ))}
                </span>
              </div>
            </div>
            {statusLabel && (
              <p
                ref={smoothText}
                role="status"
                className={cn(
                  "min-h-[1lh] truncate px-1 text-xs transition-colors duration-200 motion-reduce:transition-none",
                  over.length > 0 ? "font-medium text-warning" : "text-muted-foreground",
                )}
              >
                {!isEmpty &&
                  statusLabel(
                    to - from,
                    over[0] && { label: over[0].label, range: sayRange(over[0].from, over[0].to, locale) },
                  )}
              </p>
            )}
            {fieldName && <input type="hidden" name={fieldName} value={text} disabled={field.disabled} />}
          </div>
        )
      }}
    />
  )
}

interface TypedProps extends React.ComponentProps<"input"> {
  minute?: number
  locale: string
  step: number
  onMinuteChange: (minute: number) => void
}
/** One time as text. It takes 9, 930, 9.30 and 2pm, and the arrow keys go in steps. */
function Typed({ minute, locale, step, onMinuteChange, className, ...props }: TypedProps) {
  const [text, setText] = React.useState<string>()
  const said = minute === undefined ? "" : sayTime(minute, locale)
  const keep = () => {
    const next = text === undefined ? undefined : readTime(text)
    setText(undefined)
    if (next !== undefined && next !== minute) onMinuteChange(next)
  }
  return (
    <span className="relative grid h-full items-center">
      {/* The longest time holds the place, so that nothing moves when the hour gets another digit. */}
      <span
        aria-hidden="true"
        className="invisible col-start-1 row-start-1 h-0 overflow-hidden font-medium"
        style={{ fontFeatureSettings: '"tnum"' }}
      >
        {sayTime(1320, locale)}
      </span>
      <input
        {...props}
        size={1}
        inputMode="numeric"
        autoComplete="off"
        placeholder="–"
        value={text ?? said}
        onFocus={(event) => {
          props.onFocus?.(event)
          event.currentTarget.select()
        }}
        onChange={(event) => setText(event.currentTarget.value)}
        onBlur={(event) => {
          props.onBlur?.(event)
          keep()
        }}
        onKeyDown={(event) => {
          props.onKeyDown?.(event)
          if (event.key === "Enter" && text !== undefined) {
            event.preventDefault()
            keep()
          }
          if (event.key === "Escape" && text !== undefined) {
            event.stopPropagation()
            setText(undefined)
          }
          const by = { ArrowUp: step, ArrowDown: -step }[event.key]
          if (!by) return
          event.preventDefault()
          setText(undefined)
          onMinuteChange(Math.max(0, Math.min(1440 - step, snap((minute ?? 540) + by, step))))
        }}
        // Its digits are as wide as those that roll over it.
        style={{ fontFeatureSettings: '"tnum"' }}
        className={cn(
          "col-start-1 row-start-1 h-full w-full min-w-0 bg-transparent text-center font-medium caret-foreground outline-hidden placeholder:text-muted-foreground",
          text === undefined && "text-transparent selection:text-transparent",
          className,
        )}
      />
      <RollingNumber
        aria-hidden="true"
        className={cn(
          "pointer-events-none col-start-1 row-start-1 text-center font-medium whitespace-nowrap",
          text !== undefined && "invisible",
        )}
      >
        {said}
      </RollingNumber>
    </span>
  )
}

export { TimeField, type TimeFieldBusy, type TimeFieldProps }
