"use client"

import * as React from "react"
import { useDirection } from "@base-ui/react/direction-provider"
import { NumberField as NumberFieldPrimitive } from "@base-ui/react/number-field"
import { cn } from "cn"

import { MinusIcon, PlusIcon } from "@/registry/sedef/lib/icons"
import { passLight } from "@/registry/sedef/lib/motion"
import { useFieldValue } from "@/registry/sedef/lib/use-field-value"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

type NumberFieldProps = {
  /** null while the field is empty. */
  value?: number | null
  defaultValue?: number
  onValueChange?: (value: number | null) => void
  name?: string
  /** Such as "tr-TR". It decides how the number is written. */
  locale: string
  /** Such as a currency or a percentage. */
  format?: Intl.NumberFormatOptions
  /** Stands behind the number, such as "days". */
  unit?: string
  min?: number
  max?: number
  /** What the arrow keys, the buttons and a pull change it by. With Shift, the arrow keys go ten steps. */
  step?: number
  placeholder?: string
  required?: boolean
  disabled?: boolean
  id?: string
  className?: string
  "aria-label"?: string
  "aria-labelledby"?: string
} & (
  | {
      /** Shows where the number lies between min and max. The plate is the number, and is pulled at its edge. */
      scale: true
      min: number
      max: number
      /** Places worth stopping at, such as what was usual before. The pull catches on them. */
      stops?: readonly number[]
      decreaseLabel?: undefined
      increaseLabel?: undefined
    }
  | {
      scale?: false
      stops?: undefined
      /** Names the button with the minus, such as "Less". */
      decreaseLabel: string
      /** Names the button with the plus, such as "More". */
      increaseLabel: string
    }
)

const button =
  "grid h-full w-(--control-height) shrink-0 cursor-default place-items-center text-muted-foreground transition outline-hidden hover:text-foreground active:scale-90 data-disabled:opacity-35 motion-reduce:transition-none"

/** A click types, a pull changes. Both work on the whole field. */
function NumberField({
  value: given,
  defaultValue,
  onValueChange,
  name,
  locale,
  format,
  unit,
  min,
  max,
  step = 1,
  scale = false,
  stops = [],
  decreaseLabel,
  increaseLabel,
  placeholder,
  required,
  disabled,
  id,
  className,
  "aria-label": label,
  "aria-labelledby": labelledBy,
}: NumberFieldProps) {
  const isRtl = useDirection() === "rtl"
  const bed = React.useRef<HTMLDivElement>(null)
  const [known, change] = useFieldValue<number | null>(bed, given, defaultValue, onValueChange)
  const value = known ?? null
  const plate = React.useRef<HTMLSpanElement>(null)
  const input = React.useRef<HTMLInputElement>(null)
  const pull = React.useRef<{ x: number; value: number; isOn: boolean; stop?: number }>(undefined)
  /** Someone is at the text. Then the pointer belongs to the caret. A press on a button brings the focus, but not this. */
  const isWriting = React.useRef(false)
  const [isPulled, setIsPulled] = React.useState(false)
  const [isTyped, setIsTyped] = React.useState(false)
  const formatted = React.useMemo(() => new Intl.NumberFormat(locale, format), [locale, format])
  const span = scale ? max! - min! : 0
  const shareOf = (at: number) => Math.min(1, Math.max(0, (at - min!) / span))
  const share = scale && value !== null ? shareOf(value) : 0
  const light = () => {
    if (plate.current) passLight(plate.current)
  }

  const clamp = (next: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, next))
  /** The nearest step, without the crumbs that sums like 0.1 + 0.2 leave. */
  const stepped = (raw: number) =>
    clamp(Number(((min ?? 0) + Math.round((raw - (min ?? 0)) / step) * step).toFixed(10)))
  const down = (event: React.PointerEvent) => {
    if (disabled || event.button !== 0 || (event.target as Element).closest("button") || isWriting.current) return
    pull.current = { x: event.clientX, value: value ?? min ?? 0, isOn: false }
    bed.current!.setPointerCapture(event.pointerId)
  }
  const move = (event: React.PointerEvent) => {
    const from = pull.current
    if (!from) return
    const distance = (event.clientX - from.x) * (isRtl ? -1 : 1)
    if (!from.isOn && Math.abs(distance) < 4) return
    if (!from.isOn) {
      from.isOn = true
      setIsPulled(true)
      setIsTyped(false)
    }
    const box = bed.current!
    const reach = scale ? (distance / (box.offsetWidth - box.offsetHeight)) * span : (distance / 8) * step
    const raw = clamp(from.value + reach)
    const near = scale ? stops.find((stop) => Math.abs(stop - raw) / span < 0.018) : undefined
    if (near !== undefined && near !== from.stop) light()
    from.stop = near
    const next = near ?? stepped(raw)
    if (next !== value) change(next)
  }
  const up = () => {
    const from = pull.current
    pull.current = undefined
    if (!from) return
    if (from.isOn) {
      setIsPulled(false)
      light()
    } else {
      isWriting.current = true
      input.current!.focus()
      input.current!.select()
    }
  }

  return (
    <NumberFieldPrimitive.Root
      value={value}
      onValueChange={(next, details) => {
        const typed =
          details.reason === "input-change" || details.reason === "input-clear" || details.reason === "input-paste"
        setIsTyped(typed)
        if (typed) isWriting.current = true
        if (!typed && next !== value) light()
        change(next)
      }}
      id={id}
      name={name}
      required={required}
      locale={locale}
      format={format}
      min={min}
      max={max}
      step={step}
      smallStep={step}
      largeStep={step * 10}
      disabled={disabled}
      className={cn("w-full min-w-0", className)}
    >
      <NumberFieldPrimitive.Group
        ref={bed}
        data-slot="number-field"
        data-pulled={isPulled ? "" : undefined}
        onPointerDown={down}
        // A click still ends in the field, but only once it is clear that it was no pull.
        onMouseDown={(event) => {
          if (pull.current) event.preventDefault()
        }}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={() => {
          pull.current = undefined
          setIsPulled(false)
        }}
        className={cn(
          "group/number well relative isolate flex h-(--control-height) w-full min-w-0 cursor-ew-resize touch-pan-y items-center rounded-lg text-foreground select-none has-[input:focus]:cursor-text has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-50",
          // The plate of the scale has to stay visible in it.
          scale && "[--well:color-mix(in_srgb,var(--plate)_25%,transparent)]",
        )}
      >
        {scale && (
          <span
            ref={plate}
            aria-hidden="true"
            data-slot="number-field-plate"
            data-pulled={isPulled ? "" : undefined}
            data-empty={value === null ? "" : undefined}
            className="nacre glide absolute inset-y-(--plate-inset) start-(--plate-inset) -z-1 rounded-md bg-plate data-empty:opacity-0 data-pulled:duration-0! after:content-['']"
            style={{ insetInlineEnd: `calc(var(--plate-inset) + (100% - var(--control-height)) * ${1 - share})` }}
          >
            {/* The edge to pull at. It wakes up under the pointer. */}
            <span className="absolute end-[calc(var(--plate-inset)*1.5)] top-1/2 h-2/5 w-0.5 -translate-y-1/2 rounded-full bg-foreground/20 transition-[background-color,height] duration-200 group-hover/number:bg-foreground/45 group-data-pulled/number:h-3/5 group-data-pulled/number:bg-foreground motion-reduce:transition-none" />
          </span>
        )}
        {scale &&
          stops.map((stop) => (
            <span
              key={stop}
              aria-hidden="true"
              data-under={value !== null && value >= stop ? "" : undefined}
              className="absolute top-1/2 size-1 -translate-y-1/2 rounded-full bg-foreground/35 transition-opacity duration-200 data-under:opacity-0 motion-reduce:transition-none"
              style={{
                insetInlineStart: `calc(var(--control-height) - var(--plate-inset)*2.5 + (100% - var(--control-height)) * ${shareOf(stop)})`,
              }}
            />
          ))}
        <span className="relative grid h-full min-w-0 flex-1 items-center overflow-hidden ps-(--control-padding)">
          <NumberFieldPrimitive.Input
            ref={input}
            aria-label={label}
            aria-labelledby={labelledBy}
            placeholder={placeholder}
            onBlur={() => {
              isWriting.current = false
              setIsTyped(false)
            }}
            className={cn(
              "col-start-1 row-start-1 h-full w-full min-w-0 cursor-[inherit] bg-transparent text-start text-base text-foreground tabular-nums caret-foreground outline-hidden placeholder:text-muted-foreground md:text-sm",
              // What rolls lies over it. The caret and what is marked stay those of the browser.
              !isTyped && "text-transparent",
            )}
          />
          <span
            className={cn(
              "pointer-events-none col-start-1 row-start-1 flex min-w-0 items-center gap-[0.35em] text-base whitespace-nowrap md:text-sm",
              isTyped && "invisible",
            )}
          >
            <RollingNumber aria-hidden="true">{value === null ? "" : formatted.format(value)}</RollingNumber>
            {unit && value !== null && <span className="text-muted-foreground">{unit}</span>}
          </span>
        </span>
        {scale ? (
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none pe-(--control-padding) text-xs whitespace-nowrap text-muted-foreground tabular-nums transition-opacity duration-200 motion-reduce:transition-none",
              share > 0.72 && "opacity-0",
            )}
          >
            {formatted.format(max!)}
          </span>
        ) : (
          <span className="flex h-full pe-0.5">
            <NumberFieldPrimitive.Decrement aria-label={decreaseLabel} className={button}>
              <MinusIcon className="size-(--icon-size)" />
            </NumberFieldPrimitive.Decrement>
            <NumberFieldPrimitive.Increment aria-label={increaseLabel} className={cn(button, "-ms-2")}>
              <PlusIcon className="size-(--icon-size)" />
            </NumberFieldPrimitive.Increment>
          </span>
        )}
      </NumberFieldPrimitive.Group>
    </NumberFieldPrimitive.Root>
  )
}

export { NumberField, type NumberFieldProps }
