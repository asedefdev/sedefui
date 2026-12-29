"use client"

import * as React from "react"
import { cn } from "cn"

import { ChevronDownIcon } from "@/registry/sedef/lib/icons"
import { smoothPlate, smoothText } from "@/registry/sedef/lib/motion"
import { rove } from "@/registry/sedef/lib/rove"
import { ShapedInput } from "@/registry/sedef/lib/shaped-input"
import { intoSmallest, intoUnit, isSplit, numbersOf, packed, type Unit } from "@/registry/sedef/lib/units"
import { useFieldValue } from "@/registry/sedef/lib/use-field-value"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/registry/sedef/ui/dropdown-menu"
import { Field, FieldDescription, FieldError, FieldFix, FieldLabel } from "@/registry/sedef/ui/field"

interface UnitFieldLabels {
  /** Names the choice of the unit, such as "Unit". */
  unit: string
  /** Said when the amount would split what cannot be split, such as "Pieces cannot be split". The nearest amount is offered beside it. */
  split: (name: string) => string
}

type UnitFieldProps = {
  label: string
  /** Counted in the unit whose size is 1, whatever the unit in the field is. null while it is empty. The form gets the same. */
  value?: number | null
  defaultValue?: number
  onValueChange?: (value: number | null) => void
  /** Two or three stand side by side, more are in a menu. One of them has the size 1. */
  units: readonly Unit[]
  /** The one that is typed in, such as "box". */
  unit: string
  /** The amount stays the same, and its number is worked out anew. */
  onUnitChange: (unit: string) => void
  /** Such as "tr-TR". It decides how numbers are written, and how the parts of an amount are joined. */
  locale: string
  labels: UnitFieldLabels
  /** Why this amount cannot be, such as "Only 40 boxes are left". */
  error?: string
  name?: string
  required?: boolean
  disabled?: boolean
  className?: string
}

/** An amount and its unit. What it is in the other units rolls beneath it, and with another unit the amount stays the same. */
function UnitField({
  label,
  value: given,
  defaultValue,
  onValueChange,
  units,
  unit: chosen,
  onUnitChange,
  locale,
  labels,
  error,
  name,
  required,
  disabled,
  className,
}: UnitFieldProps) {
  const bed = React.useRef<HTMLDivElement>(null)
  const [known, change] = useFieldValue<number | null>(bed, given, defaultValue, onValueChange)
  const value = known ?? null
  const numbers = React.useMemo(() => numbersOf(locale), [locale])
  const smallest = units.find((one) => one.size === 1) ?? units[0]!
  const unit = units.find((one) => one.value === chosen) ?? smallest
  // "12." and "12" are the same amount, so what was typed is kept beside it, with its unit.
  const [typed, setTyped] = React.useState<{ text: string; value: number | null; unit: string; isRefused?: boolean }>()
  const [isLeft, setIsLeft] = React.useState(true)
  const isTyped = typed !== undefined && typed.value === value && typed.unit === unit.value
  const text = isTyped ? numbers.shape(typed.text) : value === null ? "" : numbers.write(intoUnit(value, unit))
  const isRefused = isTyped && Boolean(typed.isRefused)
  const write = (next: string) => {
    const shaped = numbers.shape(next)
    // There is no amount below zero. The minus stays there, and the amount stays as it was.
    if (shaped.startsWith("-")) return setTyped({ text: shaped, value, unit: unit.value, isRefused: true })
    const many = numbers.valueOf(shaped)
    const amount = many === null ? null : intoSmallest(many, unit)
    setTyped({ text: shaped, value: amount, unit: unit.value })
    setIsLeft(false)
    if (amount !== value) change(amount)
  }

  const say = (many: number, one: Unit) => one.say(numbers.write(many), many)
  /** The other side of the amount: packed into the larger units, or counted in the smallest one. */
  const otherWays = () => {
    const other = unit === smallest ? units.find((one) => one !== smallest) : smallest
    if (!other) return ""
    const [large, small] = unit === smallest ? [other, smallest] : [unit, other]
    const parts = value !== null && unit === smallest && smallest.whole ? packed(value, units) : []
    if (parts.length > 1 || (parts[0] && parts[0].unit !== smallest))
      return new Intl.ListFormat(locale).format(parts.map((part) => say(part.many, part.unit)))
    if (value && !(unit === smallest && smallest.whole)) return say(intoUnit(value, other), other)
    // Nothing to work out yet, so it says how the two belong together.
    return `${say(1, large)} = ${say(large.size, small)}`
  }

  const whole = value === null ? 0 : Math.max(1, Math.round(value))
  const isUneven = !disabled && isLeft && value !== null && isSplit(value, smallest)
  const isRow = units.length <= 3
  return (
    <Field name={name} invalid={Boolean(error) || isUneven || isRefused} disabled={disabled} className={className}>
      <FieldLabel>{label}</FieldLabel>
      <div
        ref={bed}
        data-slot="unit-field"
        className="group/unit well @container/unit flex h-[calc(var(--control-height)+0.5rem)] items-center rounded-xl pe-(--plate-inset) transition has-[input:disabled]:opacity-50 motion-reduce:transition-none"
      >
        <span className="relative grid h-full min-w-19 flex-1 items-center overflow-hidden text-lg font-medium *:col-start-1 *:row-start-1">
          <ShapedInput
            text={text}
            value={value === null ? "" : String(value)}
            isMeant={(character) => /\d/.test(character) || character === numbers.point || character === "-"}
            inputMode="decimal"
            placeholder="0"
            required={required}
            onText={(next, { target, nativeEvent }) => {
              // A numeric keypad has only one of the two marks. Whoever types it means the point.
              const at = (target.selectionEnd ?? next.length) - 1
              const isMark = /^[.,\u066b]$/.test((nativeEvent as InputEvent).data ?? "")
              const rest = next.slice(0, at) + next.slice(at + 1)
              const read =
                isMark && !rest.includes(numbers.point) ? next.slice(0, at) + numbers.point + next.slice(at + 1) : next
              write(read)
              return read
            }}
            onPaste={(event) => {
              const copied = event.clipboardData.getData("text")
              const pasted = numbers.read(copied)
              // Two numbers, or one that is too long, would run together into one that nobody has written.
              if (!pasted && /\p{Nd}/u.test(copied)) return event.preventDefault()
              const { selectionStart: from, selectionEnd: to, value: all } = event.currentTarget
              // Into the middle of a number it goes as it is.
              if (!pasted || (from !== 0 && all) || to !== all.length) return
              event.preventDefault()
              write(pasted)
            }}
            onBlur={() => {
              if (!isRefused) setTyped(undefined)
              setIsLeft(true)
            }}
            data-rolls={isTyped ? undefined : ""}
            data-refused={isRefused ? "" : undefined}
            className="h-full w-full min-w-0 bg-transparent px-(--control-padding) text-foreground tabular-nums caret-foreground outline-hidden transition-colors duration-0 placeholder:text-muted-foreground data-refused:text-warning data-rolls:text-transparent motion-reduce:transition-none"
          />
          {/* What rolls lies over the input. The caret and what is marked stay those of the browser. */}
          <span
            ref={smoothText}
            aria-hidden="true"
            className={cn(
              "pointer-events-none px-(--control-padding) whitespace-nowrap tabular-nums",
              isTyped && "invisible",
            )}
          >
            {text}
          </span>
        </span>
        {isRow ? (
          <div
            role="radiogroup"
            aria-label={labels.unit}
            onKeyDown={rove}
            className="relative isolate flex h-[calc(100%-2*var(--plate-inset))] min-w-0"
          >
            {/* In use the field turns to a plate itself, and then this is a piece of the bed. */}
            <span
              ref={smoothPlate}
              aria-hidden="true"
              data-under="[data-checked]"
              className="absolute -z-1 rounded-lg bg-plate opacity-0 shadow-raised transition-[opacity,background-color,box-shadow] duration-200 group-has-[input:focus-visible]/unit:bg-bed group-has-[input:focus-visible]/unit:shadow-none data-on:opacity-100 motion-reduce:transition-none"
            />
            {units.map((one) => {
              const isOn = one === unit
              return (
                <button
                  key={one.value}
                  type="button"
                  role="radio"
                  aria-checked={isOn}
                  data-checked={isOn ? "" : undefined}
                  data-one=""
                  title={one.name}
                  tabIndex={isOn ? 0 : -1}
                  disabled={disabled}
                  onClick={() => !isOn && onUnitChange(one.value)}
                  className="h-full min-w-0 cursor-default truncate rounded-lg px-2 @xs/unit:px-3 text-sm font-medium text-muted-foreground transition-colors duration-200 outline-hidden select-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-checked:text-foreground motion-reduce:transition-none"
                >
                  {one.name}
                </button>
              )
            })}
          </div>
        ) : (
          <DropdownMenu>
            <DropdownMenuTrigger
              disabled={disabled}
              aria-label={`${labels.unit}, ${unit.name}`}
              className="group/one flex h-[calc(100%-2*var(--plate-inset))] shrink-0 cursor-default items-center gap-1 rounded-lg px-3 text-sm font-medium transition-colors duration-200 outline-hidden hover:bg-foreground/6 focus-visible:ring-2 focus-visible:ring-ring data-popup-open:bg-foreground/6 motion-reduce:transition-none"
            >
              <span ref={smoothText}>{unit.name}</span>
              <ChevronDownIcon className="size-(--icon-size) text-muted-foreground transition-transform duration-200 group-data-popup-open/one:rotate-180 motion-reduce:transition-none" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuRadioGroup value={unit.value} onValueChange={(next) => onUnitChange(next as string)}>
                {units.map((one) => (
                  <DropdownMenuRadioItem key={one.value} value={one.value} closeOnClick>
                    <span className="flex-1 font-medium">{one.name}</span>
                    {value !== null && <span className="text-muted-foreground">{say(intoUnit(value, one), one)}</span>}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
      <FieldDescription>
        <span ref={smoothText} className="block min-h-lh tabular-nums">
          {otherWays()}
        </span>
      </FieldDescription>
      {error ? (
        <FieldError match>{error}</FieldError>
      ) : isUneven ? (
        <FieldError match>
          <span>{labels.split(smallest.name)}</span>
          <FieldFix
            onClick={() => {
              change(whole)
              onUnitChange(smallest.value)
            }}
          >
            {say(whole, smallest)}
          </FieldFix>
        </FieldError>
      ) : (
        <FieldError />
      )}
    </Field>
  )
}

export { type Unit, UnitField, type UnitFieldLabels, type UnitFieldProps }
