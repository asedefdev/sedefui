"use client"

import * as React from "react"
import { useDirection } from "@base-ui/react/direction-provider"
import { Field as FieldPrimitive } from "@base-ui/react/field"
import { Radio as RadioPrimitive } from "@base-ui/react/radio"
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group"
import { cn } from "cn"

import { passLight } from "@/registry/sedef/lib/motion"
import { useFieldValue } from "@/registry/sedef/lib/use-field-value"

type PearlProps = {
  step: number
  count: number
  /** How many are full. The last one may be so in part. */ value: number
}

/** They grow with what they mean, from half the size to the whole. */
const sizeOf = (step: number, count: number) => 0.5 + (step / Math.max(1, count - 1)) * 0.5

function Pearl({ step, count, value }: PearlProps) {
  const isRtl = useDirection() === "rtl"
  const part = Math.min(1, Math.max(0, value - step))
  const rest = `${(1 - part) * 100}%`
  return (
    <span
      aria-hidden="true"
      className="relative block size-[calc(var(--control-height)*0.62*var(--size))] rounded-full bg-foreground/14 transition-colors group-hover/pearl:bg-foreground/22 motion-reduce:transition-none forced-colors:border"
      style={{ "--size": sizeOf(step, count) } as React.CSSProperties}
    >
      <span
        data-pearl={part > 0 ? "on" : "off"}
        className="nacre absolute inset-0 scale-30 rounded-full bg-brand opacity-0 transition-[scale,opacity] duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] [--nacre:var(--nacre-on-ink)] data-[pearl=on]:scale-100 data-[pearl=on]:opacity-100 motion-reduce:transition-none forced-colors:bg-[Highlight]"
        // They fill one after the other, and empty from the far end.
        style={{
          transitionDelay: `${(part > 0 ? step : count - step) * 22}ms`,
          clipPath: part > 0 && part < 1 ? `inset(0 ${isRtl ? 0 : rest} 0 ${isRtl ? rest : 0})` : undefined,
        }}
      />
    </span>
  )
}

type RatingProps = {
  /** What each step means, from the lowest to the highest. There is one pearl for each. */
  words: readonly string[]
  /** From 1 to the number of words. null while nothing is chosen. */
  value?: number | null
  defaultValue?: number
  onValueChange?: (value: number) => void
  name?: string
  /** Said while nothing is chosen, such as "Pick a pearl". */
  placeholder?: string
  required?: boolean
  disabled?: boolean
  className?: string
  "aria-label"?: string
  "aria-labelledby"?: string
}

/** A string of pearls. The word beside them says what the choice means. */
function Rating({
  words,
  value: given,
  defaultValue,
  onValueChange,
  name,
  placeholder = "",
  required,
  disabled,
  className,
  "aria-label": label,
  "aria-labelledby": labelledBy,
}: RatingProps) {
  const isRtl = useDirection() === "rtl"
  const root = React.useRef<HTMLDivElement>(null)
  const [known, change] = useFieldValue<number | null>(
    root,
    given,
    defaultValue,
    onValueChange as (value: number | null) => void,
  )
  const value = known ?? null
  /** What it would be if the finger let go now. */
  const [near, setNear] = React.useState<number>()
  const shown = near ?? value ?? 0
  const pearls = () => [...root.current!.querySelectorAll<HTMLElement>("[role=radio]")]
  const at = (x: number) =>
    Math.max(
      1,
      pearls().filter((one) => {
        const box = one.getBoundingClientRect()
        return isRtl ? x < box.right : x > box.left
      }).length,
    )
  const choose = (next: number) => {
    if (next === value) return
    change(next)
    root.current!.querySelectorAll<HTMLElement>("[data-pearl]").forEach((pearl, index) => {
      if (index < next) setTimeout(() => passLight(pearl), index * 45)
    })
  }
  return (
    <div
      data-slot="rating"
      className={cn(
        "flex w-fit max-w-full flex-wrap items-center gap-x-3 gap-y-1 transition-opacity motion-reduce:transition-none",
        disabled && "opacity-50",
        className,
      )}
    >
      <RadioGroupPrimitive
        ref={root}
        name={name}
        value={value}
        onValueChange={(next) => choose(next as number)}
        required={required}
        disabled={disabled}
        aria-label={label}
        // Without one, the label or the legend around it names it. An empty prop would take that name away.
        {...(labelledBy && { "aria-labelledby": labelledBy })}
        // The first pearl is smaller than its room, so the string begins that much further out and stands in line with the text above.
        className="ms-[calc((max(1.5rem,var(--control-height)*0.31+0.5rem)-var(--control-height)*0.31)/-2)] flex touch-pan-y rounded-lg select-none"
        onPointerDown={(event) => {
          if (disabled || event.button !== 0) return
          event.currentTarget.setPointerCapture(event.pointerId)
          setNear(at(event.clientX))
        }}
        onPointerMove={(event) => {
          if (near !== undefined) setNear(at(event.clientX))
        }}
        onPointerUp={(event) => {
          if (near === undefined) return
          const next = at(event.clientX)
          setNear(undefined)
          choose(next)
          pearls()[next - 1]!.focus({ preventScroll: true })
        }}
        onPointerCancel={() => setNear(undefined)}
      >
        {words.map((word, step) => (
          // A field of its own. Otherwise the label of the group would belong to every pearl, and a click on it would choose one.
          <FieldPrimitive.Root key={word} render={<span />} className="flex">
            <RadioPrimitive.Root
              value={step + 1}
              aria-label={word}
              style={{
                width: `max(1.5rem, calc(var(--control-height) * ${0.62 * sizeOf(step, words.length)} + 0.5rem))`,
              }}
              className="group/pearl grid h-(--control-height) cursor-default place-items-center rounded-lg transition outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:cursor-not-allowed motion-reduce:transition-none"
            >
              <Pearl step={step} count={words.length} value={shown} />
            </RadioPrimitive.Root>
          </FieldPrimitive.Root>
        ))}
      </RadioGroupPrimitive>
      {/* All words lie on each other, so the longest one keeps the room for the rest. */}
      <span aria-hidden="true" data-slot="rating-word" className="grid text-sm">
        {[placeholder, ...words].map((one, index) => (
          <span
            key={index}
            data-on={index === shown ? "" : undefined}
            className={cn(
              "col-start-1 row-start-1 opacity-0 transition-opacity duration-200 data-on:opacity-100 motion-reduce:transition-none",
              index === 0 ? "text-muted-foreground" : "font-medium text-foreground",
            )}
          >
            {one}
          </span>
        ))}
      </span>
    </div>
  )
}

type RatingValueProps = {
  /** May lie between two steps, such as an average of 3.6. */
  value: number
  /** How many pearls there are. */
  count?: number
  /** Says the whole value, such as "3.6 of 5". */
  "aria-label": string
  className?: string
}

/** The pearls only to look at, such as for an average. */
function RatingValue({ value, count = 5, "aria-label": label, className }: RatingValueProps) {
  return (
    <span
      role="img"
      aria-label={label}
      data-slot="rating-value"
      className={cn("inline-flex items-center gap-1", className)}
    >
      {Array.from({ length: count }, (_, step) => (
        <Pearl key={step} step={step} count={count} value={value} />
      ))}
    </span>
  )
}

export { Rating, RatingValue, type RatingProps, type RatingValueProps }
