"use client"

import * as React from "react"
import { useDirection } from "@base-ui/react/direction-provider"
import { Field as FieldPrimitive } from "@base-ui/react/field"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { cn } from "cn"

import { followOpener } from "@/registry/sedef/lib/follow"
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from "@/registry/sedef/lib/icons"
import { countOf, dateOf, formatMonths, monthOf, monthsOf } from "@/registry/sedef/lib/months"
import { passLight, smoothText, still } from "@/registry/sedef/lib/motion"
import { useFieldValue } from "@/registry/sedef/lib/use-field-value"
import { Button } from "@/registry/sedef/ui/button"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

type MonthGridProps = {
  /** One month, "2026-10", or with range "2026-10/2026-12". */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Any months in a row, by dragging or with two clicks. */
  range?: boolean
  /** First month that can be picked, as "2026-01". */
  min?: string
  /** Last month that can be picked, as "2027-12". */
  max?: string
  /** The month we are in, as "2026-12". It is underlined. Without it, the clock of the user decides. */
  now?: string
  /** Such as "tr-TR". */
  locale: string
  previousLabel: string
  nextLabel: string
  /** Names a quarter, such as "Q1". With range, it adds a button for each. */
  quarterLabel?: (quarter: number) => string
  className?: string
}

/** An empty choice, which no month is in. */
const none = [Infinity, -Infinity] as const
const today = () => {
  const date = new Date()
  return monthOf(date.getFullYear() * 12 + date.getMonth())
}

const arrow =
  "grid size-(--control-height) cursor-default place-items-center rounded-lg text-muted-foreground transition outline-hidden hover:bg-bed hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-disabled:pointer-events-none aria-disabled:opacity-30 motion-reduce:transition-none"

/** The twelve months never move. Only the year rolls, and the plate runs from one row into the next, like marked text. */
function MonthGrid({
  value: given,
  defaultValue,
  onValueChange,
  range = false,
  min,
  max,
  now = today(),
  locale,
  quarterLabel,
  previousLabel,
  nextLabel,
  className,
}: MonthGridProps) {
  const isRtl = useDirection() === "rtl"
  const root = React.useRef<HTMLDivElement>(null)
  const yearId = React.useId()
  const [value, change] = useFieldValue(root, given, defaultValue, onValueChange)
  const chosen = monthsOf(value)
  const [from, to] = chosen ? [countOf(chosen.from), countOf(chosen.to)] : none
  const [low, high] = [min ? countOf(min) : -Infinity, max ? countOf(max) : Infinity]
  const within = (count: number) => Math.min(high, Math.max(low, count))
  const [focused, setFocused] = React.useState(() => (chosen ? to : within(countOf(now))))
  const [year, setYear] = React.useState(Math.floor(focused / 12))
  /** The end that stays while the other one is looked for. */
  const [anchor, setAnchor] = React.useState<number>()
  const [reach, setReach] = React.useState<number>()
  const isHeld = React.useRef(false)
  /** The month whose press has just set the first end. Its click must not count again. */
  const pressed = React.useRef<number>(undefined)
  const months = React.useRef<HTMLDivElement>(null)
  const names = React.useMemo(() => {
    const [short, long] = (["short", "long"] as const).map(
      (month) => new Intl.DateTimeFormat(locale, { month, timeZone: "UTC", calendar: "gregory" }),
    )
    return Array.from({ length: 12 }, (_, month) => ({
      short: short!.format(dateOf(month)),
      long: long!.format(dateOf(month)),
    }))
  }, [locale])
  const [start, end] =
    anchor === undefined ? [from, to] : [Math.min(anchor, reach ?? anchor), Math.max(anchor, reach ?? anchor)]
  const hasQuarters = range && quarterLabel !== undefined
  const isOpen = (count: number) => count >= low && count <= high

  const choose = (a: number, b: number) => {
    setAnchor(undefined)
    setReach(undefined)
    const [first, last] = [Math.min(a, b), Math.max(a, b)].map((count) => monthOf(within(count)))
    change(range ? `${first}/${last}` : first!)
  }
  const press = (count: number) => {
    setFocused(count)
    if (!range) choose(count, count)
    else if (anchor === undefined) {
      setAnchor(count)
      setReach(count)
    } else choose(anchor, count)
  }
  const [isFirst, isLast] = [year * 12 - 1 < low, (year + 1) * 12 > high]
  const first = React.useRef(true)
  React.useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    for (const plate of months.current!.querySelectorAll<HTMLElement>("[data-plate][data-on]")) passLight(plate)
  }, [value])

  // Such as the first month of the year that is shown, when the one with the focus is in another.
  const stop =
    Math.floor(focused / 12) === year && isOpen(focused)
      ? focused
      : [...Array(12).keys()].map((month) => year * 12 + month).find(isOpen)
  const keys = (event: React.KeyboardEvent) => {
    const side = isRtl ? -1 : 1
    const by = { ArrowLeft: -side, ArrowRight: side, ArrowUp: -3, ArrowDown: 3, PageUp: -12, PageDown: 12 }[event.key]
    if (event.key === "Escape" && anchor !== undefined) {
      event.stopPropagation()
      setAnchor(undefined)
      setReach(undefined)
      return
    }
    if (by === undefined || stop === undefined) return
    event.preventDefault()
    const next = within(stop + by)
    setFocused(next)
    setYear(Math.floor(next / 12))
    if (anchor !== undefined) setReach(next)
    requestAnimationFrame(() => months.current!.querySelector<HTMLElement>("[tabindex='0']")?.focus())
  }

  return (
    <div
      ref={root}
      data-slot="month-grid"
      dir={isRtl ? "rtl" : undefined}
      className={cn("flex w-full flex-col gap-2 text-sm select-none", className)}
    >
      <div className="flex items-center justify-between">
        <button
          type="button"
          aria-label={previousLabel}
          aria-disabled={isFirst}
          onClick={() => {
            if (!isFirst) setYear(year - 1)
          }}
          className={arrow}
        >
          <ChevronLeftIcon className="size-(--icon-size) rtl:-scale-x-100" />
        </button>
        <p id={yearId} aria-live="polite" className="font-medium">
          <RollingNumber>{new Intl.NumberFormat(locale, { useGrouping: false }).format(year)}</RollingNumber>
        </p>
        <button
          type="button"
          aria-label={nextLabel}
          aria-disabled={isLast}
          onClick={() => {
            if (!isLast) setYear(year + 1)
          }}
          className={arrow}
        >
          <ChevronRightIcon className="size-(--icon-size) rtl:-scale-x-100" />
        </button>
      </div>
      <div className={cn("grid gap-x-1", hasQuarters && "grid-cols-[auto_1fr]")}>
        {hasQuarters && (
          <div className="grid grid-rows-4 py-(--plate-inset)">
            {[0, 1, 2, 3].map((quarter) => {
              const begin = year * 12 + quarter * 3
              return (
                <button
                  key={quarter}
                  type="button"
                  disabled={!isOpen(begin) && !isOpen(begin + 2)}
                  data-on={start <= begin && end >= begin + 2 ? "" : undefined}
                  onClick={() => choose(begin, begin + 2)}
                  className="h-[calc(var(--control-height)-var(--plate-inset))] cursor-default rounded-md px-2 text-xs text-muted-foreground tabular-nums transition outline-hidden hover:bg-bed hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-35 data-on:font-medium data-on:text-foreground motion-reduce:transition-none"
                >
                  {quarterLabel!(quarter + 1)}
                </button>
              )
            })}
          </div>
        )}
        <div
          ref={months}
          role="group"
          aria-labelledby={yearId}
          onKeyDown={keys}
          onPointerLeave={() => {
            if (!isHeld.current && anchor !== undefined) setReach(anchor)
          }}
          className="relative isolate grid touch-none grid-cols-3 rounded-lg bg-bed p-(--plate-inset)"
        >
          {[0, 1, 2, 3].map((row) => {
            const begin = year * 12 + row * 3
            const isOn = start <= begin + 2 && end >= begin
            // A row before or after the choice waits at the edge it will be entered from.
            const [left, right] = isOn
              ? [Math.max(0, start - begin), Math.max(0, begin + 2 - end)]
              : end < begin
                ? [0, 3]
                : [3, 0]
            return (
              <span
                key={row}
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-(--plate-inset) -z-1 h-[calc(var(--control-height)-var(--plate-inset))]"
                style={{ top: `calc(var(--plate-inset) + (var(--control-height) - var(--plate-inset)) * ${row})` }}
              >
                <span
                  data-plate=""
                  data-on={isOn ? "" : undefined}
                  className="nacre absolute inset-y-px rounded-md bg-plate opacity-0 transition-[inset-inline-start,inset-inline-end,opacity] duration-250 ease-[cubic-bezier(0.2,0.8,0.2,1)] data-on:opacity-100 motion-reduce:transition-none"
                  style={{ insetInlineStart: `${(left / 3) * 100}%`, insetInlineEnd: `${(right / 3) * 100}%` }}
                />
              </span>
            )
          })}
          {names.map((name, month) => {
            const count = year * 12 + month
            const isIn = count >= start && count <= end
            return (
              <button
                key={month}
                type="button"
                disabled={!isOpen(count)}
                tabIndex={count === stop ? 0 : -1}
                aria-pressed={isIn}
                aria-current={countOf(now) === count ? "date" : undefined}
                onPointerDown={(event) => {
                  if (!range || event.button !== 0 || anchor !== undefined) return
                  isHeld.current = true
                  pressed.current = count
                  setFocused(count)
                  setAnchor(count)
                  setReach(count)
                  // Touch would keep all moves on the month it began on.
                  event.currentTarget.releasePointerCapture(event.pointerId)
                  const release = (up: PointerEvent) => {
                    isHeld.current = false
                    const over = document.elementFromPoint(up.clientX, up.clientY)?.closest<HTMLElement>("[data-month]")
                    const last = over && months.current?.contains(over) ? Number(over.dataset.month) : undefined
                    if (last === count) return
                    pressed.current = undefined
                    if (last !== undefined) choose(count, last)
                  }
                  addEventListener("pointerup", release, { once: true })
                }}
                onPointerEnter={() => {
                  if (anchor !== undefined) setReach(count)
                }}
                onClick={() => {
                  if (pressed.current === count) pressed.current = undefined
                  else press(count)
                }}
                data-month={count}
                data-in={isIn ? "" : undefined}
                className="relative h-[calc(var(--control-height)-var(--plate-inset))] cursor-default rounded-md px-2 text-muted-foreground transition-colors duration-200 outline-hidden hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset disabled:pointer-events-none disabled:opacity-35 data-in:font-medium data-in:text-foreground aria-[current=date]:underline aria-[current=date]:decoration-2 aria-[current=date]:underline-offset-4 motion-reduce:transition-none forced-colors:data-in:outline-2"
              >
                <span className="sr-only">{`${name.long} ${year}`}</span>
                <span aria-hidden="true">{name.short}</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

type MonthPickerProps = MonthGridProps & {
  name?: string
  disabled?: boolean
  /** Shown while no month is chosen. */
  placeholder: string
  /** Text of a button that removes the choice. Without it, no button is rendered. */
  clearLabel?: string
  id?: string
  "aria-label"?: string
}

/** The field with its months in a panel. It says a range in words, such as "October – December 2026". */
function MonthPicker({
  value: given,
  defaultValue,
  onValueChange,
  name,
  disabled,
  placeholder,
  clearLabel,
  id,
  className,
  "aria-label": label,
  ...grid
}: MonthPickerProps) {
  const [open, setOpen] = React.useState(false)
  const root = React.useRef<HTMLSpanElement>(null)
  const popup = React.useRef<HTMLDivElement>(null)
  const textId = React.useId()
  const [known, change] = useFieldValue(root, given, defaultValue, onValueChange)
  const value = monthsOf(known) ? known! : ""
  const pick = (next: string) => {
    change(next)
    // The plate arrives first, so that people see what they have chosen.
    setTimeout(() => setOpen(false), next && !still() ? 260 : 0)
  }
  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <FieldPrimitive.Control
        id={id}
        name={name}
        disabled={disabled}
        aria-label={label}
        value={value}
        render={(props) => {
          const {
            name: fieldName,
            value: text,
            defaultValue: _,
            onChange: __,
            ref,
            ...field
          } = props as React.ComponentProps<"input">
          // The name needs both parts: what the field is, and the months it holds.
          const names = label ? field.id : field["aria-labelledby"]
          return (
            <>
              <PopoverPrimitive.Trigger
                {...(field as object)}
                ref={ref as React.Ref<HTMLButtonElement>}
                data-slot="month-picker"
                aria-labelledby={names ? `${names} ${textId}` : undefined}
                className={cn(
                  "well flex h-(--control-height) w-full min-w-0 items-center justify-between gap-2 rounded-lg px-(--control-padding) text-sm text-foreground select-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50",
                  className,
                )}
              >
                <span
                  ref={root}
                  id={textId}
                  className={cn(
                    "min-w-0 transition-colors motion-reduce:transition-none",
                    !value && "text-muted-foreground",
                  )}
                >
                  <span ref={smoothText} className="block truncate">
                    {value ? formatMonths(value, grid.locale) : placeholder}
                  </span>
                </span>
                <CalendarIcon className="size-(--icon-size) shrink-0 text-muted-foreground" />
              </PopoverPrimitive.Trigger>
              {fieldName && <input type="hidden" name={fieldName} value={text} disabled={field.disabled} />}
              <PopoverPrimitive.Portal>
                <PopoverPrimitive.Positioner
                  ref={followOpener}
                  side="bottom"
                  align="start"
                  sideOffset={4}
                  className="isolate z-50"
                >
                  <PopoverPrimitive.Popup
                    ref={popup}
                    data-slot="month-picker-content"
                    aria-labelledby={names ?? textId}
                    initialFocus={() => popup.current?.querySelector<HTMLElement>("[data-month][tabindex='0']") ?? true}
                    className="floating pour relative flex max-h-(--available-height) w-72 max-w-(--available-width) origin-(--transform-origin) flex-col gap-2 overflow-y-auto rounded-xl border border-transparent p-[calc(var(--space-item)*1.5)] text-sm text-popover-foreground outline-hidden duration-150 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-[side=bottom]:data-open:slide-in-from-top-2 data-[side=top]:data-open:slide-in-from-bottom-2 motion-reduce:animate-none"
                  >
                    <MonthGrid {...grid} value={value} onValueChange={pick} />
                    {clearLabel && (
                      <Button variant="ghost" size="sm" disabled={!value} onClick={() => pick("")}>
                        {clearLabel}
                      </Button>
                    )}
                  </PopoverPrimitive.Popup>
                </PopoverPrimitive.Positioner>
              </PopoverPrimitive.Portal>
            </>
          )
        }}
      />
    </PopoverPrimitive.Root>
  )
}

export { MonthGrid, MonthPicker, type MonthGridProps, type MonthPickerProps }
