"use client"

import * as React from "react"
import { useDirection } from "@base-ui/react/direction-provider"
import { Field as FieldPrimitive } from "@base-ui/react/field"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { cn } from "cn"
import {
  DateLib,
  DayButton,
  DayPicker,
  type DayPickerLocale,
  type DayPickerProps,
  type MonthProps,
} from "react-day-picker"

import { followOpener } from "@/registry/sedef/lib/follow"
import { CalendarIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from "@/registry/sedef/lib/icons"
import { quick, smoothText, still } from "@/registry/sedef/lib/motion"
import { Button } from "@/registry/sedef/ui/button"

const arrow =
  "flex size-(--control-height) items-center justify-center rounded-lg text-muted-foreground transition outline-hidden hover:bg-bed hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-disabled:pointer-events-none aria-disabled:opacity-40 motion-reduce:transition-none"

/** Fades from one month to the next. A copy of the old month stays behind while it leaves. */
function Month({ calendarMonth, displayIndex: _, ...props }: MonthProps) {
  const root = React.useRef<HTMLDivElement>(null)
  const shown = React.useRef<{ time: number; copy: HTMLElement } | null>(null)
  const time = calendarMonth.date.getTime()

  React.useLayoutEffect(() => {
    const element = root.current!
    const old = shown.current
    const copy = element.cloneNode(true) as HTMLElement
    copy.querySelector("[data-leaving]")?.remove()
    shown.current = { time, copy }
    if (!old || old.time === time) return
    element.querySelector("[data-leaving]")?.remove()
    if (still()) return

    const weeks = element.querySelector("tbody")!
    const forward = time > old.time === (getComputedStyle(element).direction === "ltr")
    const [ahead, behind] = forward ? ["8px", "-8px"] : ["-8px", "8px"]
    old.copy.dataset.leaving = ""
    old.copy.inert = true
    old.copy.ariaHidden = "true"
    Object.assign(old.copy.style, { position: "absolute", inset: "0" })
    // The caption changes by itself: the year rolls.
    for (const part of [old.copy.firstElementChild as HTMLElement, old.copy.querySelector("thead")])
      part?.style.setProperty("visibility", "hidden")
    element.append(old.copy)
    old.copy.querySelector("tbody")!.animate({ translate: ["0", behind] }, quick)
    // Gone before the new month is readable, so that the numbers do not mix.
    old.copy.animate({ opacity: [1, 0] }, { ...quick, duration: 90, fill: "forwards" }).onfinish = () =>
      old.copy.remove()
    weeks.animate({ opacity: [0, 1], translate: [ahead, "0"] }, { ...quick, delay: 50, fill: "backwards" })
  })

  return <div {...props} ref={root} />
}

const calendarParts: DayPickerProps["components"] = {
  Month,
  CaptionLabel: (props) => <span {...props} ref={smoothText} />,
  PreviousMonthButton: ({ children: _, ...props }) => (
    <button {...props}>
      <ChevronLeftIcon className="size-(--icon-size) rtl:rotate-180" />
    </button>
  ),
  NextMonthButton: ({ children: _, ...props }) => (
    <button {...props}>
      <ChevronRightIcon className="size-(--icon-size) rtl:rotate-180" />
    </button>
  ),
  // English names say "14th" where the button shows "14", and voice control looks for what is shown.
  DayButton: ({ "aria-label": label, ...props }) => (
    <DayButton aria-label={label?.replace(/(\d)(?:st|nd|rd|th)\b/, "$1")} {...props} />
  ),
  Chevron: () => <ChevronDownIcon className="size-[calc(var(--icon-size)*0.875)] text-muted-foreground" />,
}

const calendarClasses: DayPickerProps["classNames"] = {
  months: "relative flex flex-wrap gap-(--space-stack)",
  month: "relative flex flex-col gap-2",
  nav: "absolute inset-x-0 top-0 z-1 flex justify-between",
  button_previous: arrow,
  button_next: arrow,
  month_caption: "flex h-(--control-height) items-center justify-center font-semibold",
  caption_label: "flex items-center gap-1 text-sm font-medium",
  dropdowns: "relative flex items-center gap-2",
  dropdown_root:
    "relative rounded-md px-1 transition focus-within:ring-3 focus-within:ring-ring/50 motion-reduce:transition-none",
  // The native select lies over its visible text. Its list opens in the colors of the system.
  dropdown: "absolute inset-0 w-full cursor-pointer opacity-0",
  // The days lie on a bed, and the chosen one is a plate.
  month_grid:
    "border-separate border-spacing-0 rounded-[calc(var(--radius)+var(--plate-inset))] bg-bed p-(--plate-inset)",
  weekday: "h-[calc(var(--control-height)*0.8)] w-(--control-height) text-xs font-normal text-muted-foreground",
  day: "group/day size-(--control-height) p-0 text-center",
  day_button:
    "relative flex size-(--control-height) cursor-default items-center justify-center rounded-lg text-sm tabular-nums transition duration-150 outline-hidden motion-reduce:transition-none hover:bg-foreground/6 focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:text-muted-foreground disabled:opacity-45 group-data-today/day:after:absolute group-data-today/day:after:bottom-1 group-data-today/day:after:size-1 group-data-today/day:after:rounded-full group-data-today/day:after:bg-brand group-data-selected/day:bg-plate group-data-selected/day:font-semibold group-data-selected/day:shadow-raised forced-colors:focus-visible:outline-2 forced-colors:group-data-selected/day:outline-2",
  outside: "text-muted-foreground",
  hidden: "invisible",
}

type CalendarProps = DayPickerProps & {
  /** Language of the calendar, from react-day-picker/locale. Its texts and the first day of the week come from here. */
  locale: Partial<DayPickerLocale>
}

/** The month grid alone, for other layouts. Takes the props of DayPicker from react-day-picker. */
function Calendar({ className, classNames, components, ...props }: CalendarProps) {
  return (
    <DayPicker
      data-slot="calendar"
      // Always six weeks, so that nothing around the calendar moves.
      fixedWeeks
      dir={useDirection() === "rtl" ? "rtl" : undefined}
      className={cn("w-fit", className)}
      classNames={{ ...calendarClasses, ...classNames }}
      components={{ ...calendarParts, ...components }}
      {...props}
    />
  )
}

/** Reads "YYYY-MM-DD" as a day in the user's own time zone. Anything else, such as 30 February, is no date. */
function parseDay(value: string | undefined): Date | undefined {
  const [, year, month, day] = /^(\d{4})-(\d\d)-(\d\d)$/.exec(value ?? "")?.map(Number) ?? []
  if (!year || !month || !day) return undefined
  const date = new Date(year, month - 1, day)
  return date.getMonth() === month - 1 && date.getDate() === day ? date : undefined
}

const formatDay = (date: Date) =>
  [
    String(date.getFullYear()).padStart(4, "0"),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-")

type DatePickerProps = {
  /** The day as "YYYY-MM-DD". It is text, because a calendar day has no time zone. */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string | undefined) => void
  /** First day that can be picked, as "YYYY-MM-DD". */
  min?: string
  /** Last day that can be picked, as "YYYY-MM-DD". */
  max?: string
  name?: string
  disabled?: boolean
  /** From react-day-picker/locale. It holds functions, so pass it from a Client Component. */
  locale: Partial<DayPickerLocale>
  /** Shown while no day is chosen. */
  placeholder: string
  /** The days people mean most often, such as tomorrow or the end of the month. They can be picked in one press. */
  shortcuts?: { label: string; value: string }[]
  /** Text of a button that removes the day. Without it, no button is rendered. */
  clearLabel?: string
  id?: string
  className?: string
  "aria-label"?: string
}

/** The field with its calendar. value is text like "2026-12-25", or "" for no date. clearLabel adds a button that removes the day. shortcuts offers a few days by name, such as Tomorrow. */
function DatePicker({
  value,
  defaultValue,
  onValueChange,
  min,
  max,
  name,
  disabled,
  locale,
  placeholder,
  shortcuts = [],
  clearLabel,
  id,
  className,
  "aria-label": label,
}: DatePickerProps) {
  const [own, setOwn] = React.useState(defaultValue)
  const [open, setOpen] = React.useState(false)
  const popup = React.useRef<HTMLDivElement>(null)
  const textId = React.useId()
  const [seen, setSeen] = React.useState(value)
  // An owner clears the day by passing undefined, so the last pick must not come back then.
  if (value !== seen) {
    setSeen(value)
    setOwn(value)
  }
  const day = parseDay(value ?? own)
  const first = parseDay(min)
  const last = parseDay(max)
  const dates = new DateLib({ locale: locale as DayPickerLocale })
  const near = shortcuts.flatMap(({ label: name, value: text }) => {
    const date = parseDay(text)
    return date && !(first && date < first) && !(last && date > last) ? [{ name, date }] : []
  })

  React.useEffect(() => {
    const reset = (event: Event) => {
      const button = document.getElementById(textId)?.closest("button")
      if (button && button.form === event.target && !event.defaultPrevented) setOwn(defaultValue)
    }
    document.addEventListener("reset", reset)
    return () => document.removeEventListener("reset", reset)
  }, [textId, defaultValue])

  /** Lists of months and years, for when the arrows would take too many clicks. */
  const farApart = last !== undefined && (first ? last.getFullYear() - first.getFullYear() > 1 : last <= new Date())
  const pick = (date: Date | undefined) => {
    const next = date && formatDay(date)
    setOwn(next)
    setOpen(false)
    onValueChange?.(next)
  }

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <FieldPrimitive.Control
        id={id}
        name={name}
        disabled={disabled}
        aria-label={label}
        value={day ? formatDay(day) : ""}
        render={(props) => {
          const {
            name: fieldName,
            value: text,
            defaultValue: _,
            onChange: __,
            ref,
            ...field
          } = props as React.ComponentProps<"input">
          // The name needs both parts: what the field is, and the day it holds.
          const names = label ? field.id : field["aria-labelledby"]
          return (
            <>
              <PopoverPrimitive.Trigger
                {...(field as object)}
                ref={ref as React.Ref<HTMLButtonElement>}
                data-slot="date-picker"
                aria-labelledby={names ? `${names} ${textId}` : undefined}
                className={cn(
                  "well flex h-(--control-height) w-full min-w-0 items-center justify-between gap-2 rounded-lg px-(--control-padding) text-sm text-foreground select-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50",
                  className,
                )}
              >
                <span
                  ref={smoothText}
                  id={textId}
                  className={cn("truncate transition motion-reduce:transition-none", !day && "text-muted-foreground")}
                >
                  {day ? dates.format(day, "PPP") : placeholder}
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
                    data-slot="date-picker-content"
                    aria-labelledby={names ?? textId}
                    initialFocus={() =>
                      popup.current?.querySelector<HTMLElement>("[role=grid] button[tabindex='0']") ?? true
                    }
                    className="relative flex max-h-(--available-height) max-w-(--available-width) origin-(--transform-origin) flex-col gap-(--space-item) overflow-y-auto rounded-2xl border border-transparent floating pour text-sm text-popover-foreground p-[calc(var(--space-item)*1.5)] outline-hidden duration-150 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-[side=bottom]:data-open:slide-in-from-top-2 data-[side=top]:data-open:slide-in-from-bottom-2 motion-reduce:animate-none"
                  >
                    {near.length > 0 && (
                      <div data-slot="date-picker-shortcuts" className="flex w-0 min-w-full flex-wrap">
                        {near.map(({ name, date }) => (
                          <button
                            key={name}
                            type="button"
                            onClick={() => pick(date)}
                            className="flex flex-1 cursor-default flex-col rounded-lg px-2.5 py-1.5 text-start whitespace-nowrap transition outline-hidden hover:bg-bed focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none"
                          >
                            <span className="font-medium">{name}</span>
                            <span className="text-xs text-muted-foreground">{dates.format(date, "d MMM")}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    <Calendar
                      mode="single"
                      required
                      locale={locale}
                      selected={day}
                      onSelect={pick}
                      defaultMonth={day}
                      startMonth={first}
                      endMonth={last}
                      disabled={[...(first ? [{ before: first }] : []), ...(last ? [{ after: last }] : [])]}
                      captionLayout={farApart ? "dropdown" : "label"}
                    />
                    {clearLabel && (
                      <Button variant="ghost" size="sm" disabled={!day} onClick={() => pick(undefined)}>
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

export { Calendar, DatePicker, type CalendarProps, type DatePickerProps }
