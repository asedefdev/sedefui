"use client"

import * as React from "react"
import { Field as FieldPrimitive } from "@base-ui/react/field"
import { cn } from "cn"

import { clamp } from "@/registry/sedef/lib/draw"
import { CheckIcon, ChevronDownIcon, ChevronRightIcon, SearchIcon } from "@/registry/sedef/lib/icons"
import { type LevelOption, levelsOf } from "@/registry/sedef/lib/levels"
import { Mark } from "@/registry/sedef/lib/mark"
import { quick, smoothText, still } from "@/registry/sedef/lib/motion"
import { useFieldValue } from "@/registry/sedef/lib/use-field-value"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/registry/sedef/ui/field"
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/sedef/ui/popover"

interface LevelSelectLabels {
  /** Stands in the empty field, such as "Choose an account". */
  placeholder: string
  /** Names the top, where every way begins, such as "All accounts". */
  top: string
  /** Such as "Name or number". */
  search: string
  /** How much is right inside one, such as "12 accounts". many is written as in the language. */
  inside: (many: string) => string
  /** How many a search has found in all levels, such as "4 found". */
  found: (many: string) => string
  /** Nothing has this name. */
  none: string
  /** Names the row that chooses a level itself and not something in it, such as "All of Banks". Without it, only what has nothing inside can be chosen. */
  whole?: (name: string) => string
  /** Says so where only the lowest can be chosen, such as "Only an account at the lowest level can be booked on". */
  lowest?: string
}

type LevelSelectProps = {
  label: string
  /** All of them in one list. Each one only knows what it is in. */
  options: readonly LevelOption[]
  /** The id of the chosen one, or null. The form gets the same. */
  value?: string | null
  defaultValue?: string
  onValueChange?: (value: string | null) => void
  /** Such as "en". It decides how numbers are written. */
  locale: string
  labels: LevelSelectLabels
  /** Stands beneath until something is chosen. Then the way to it stands there. */
  help?: string
  /** Why this one cannot be, such as "This account was closed in March". */
  error?: string
  name?: string
  disabled?: boolean
  className?: string
}

/** How tall a row is, as CSS. One that was found has its way in a second line. */
const heights = { level: "(var(--control-height) + 0.25rem)", found: "(var(--row-height) + 0.5rem)" }
/** Rows that are drawn above and below those that are seen. */
const spare = 6

interface ListProps extends Pick<LevelSelectProps, "label" | "labels" | "locale"> {
  id: string
  levels: ReturnType<typeof levelsOf>
  value: string | null
  onChoose: (id: string) => void
}

/** What the field opens: the way, and what is in the level it has led to. */
function LevelList({ id, label, labels, locale, levels, value, onChoose }: ListProps) {
  const box = React.useRef<HTMLDivElement>(null)
  const rows = React.useRef<HTMLDivElement>(null)
  const input = React.useRef<HTMLInputElement>(null)
  // It opens where the chosen one is.
  const [level, setLevel] = React.useState(() => {
    if (value === null) return undefined
    return levels.in(value).length > 0 ? value : levels.wayTo(value).at(-2)?.id
  })
  const [at, setAt] = React.useState<string | undefined>(value ?? undefined)
  const [query, setQuery] = React.useState("")
  const [first, setFirst] = React.useState(0)
  const number = new Intl.NumberFormat(locale)

  const isSearch = query.trim() !== ""
  const found = React.useMemo(() => levels.find(query), [levels, query])
  const way = levels.wayTo(level)
  const here = way.at(-1)
  const list = isSearch ? found : [...(here && labels.whole ? [here] : []), ...levels.in(level)]
  const index = Math.max(
    0,
    list.findIndex((one) => one.id === at),
  )
  const now = list[index]
  const height = heights[isSearch ? "found" : "level"]
  const from = Math.max(0, Math.min(first, list.length - 1) - spare)

  const show = (to: number, isMiddle = false) => {
    const view = box.current!
    const row = view.scrollHeight / Math.max(1, list.length)
    if (list.length * row <= view.clientHeight + 1) return setFirst(0)
    view.scrollTop = isMiddle
      ? (to + 0.5) * row - view.clientHeight / 2
      : Math.min(to * row, Math.max(view.scrollTop, (to + 1) * row - view.clientHeight))
    setFirst(Math.floor(view.scrollTop / row))
  }
  const go = (next: number) => {
    if (list.length === 0) return
    const to = (next + list.length) % list.length
    setAt(list[to]!.id)
    show(to)
  }
  /** Each level comes from the side the way goes to. */
  const slide = React.useRef(0)
  const enter = (next: string | undefined, coming?: string) => {
    slide.current = levels.wayTo(next).length < way.length ? -1 : 1
    setLevel(next)
    setAt(coming)
    setQuery("")
    input.current?.focus({ preventScroll: true })
  }
  const back = () => {
    if (here) enter(way.at(-2)?.id, here.id)
  }
  const arrive = React.useRef<() => void>(undefined)
  React.useLayoutEffect(() => {
    arrive.current = () => show(index, true)
  })
  React.useLayoutEffect(() => {
    // Whoever comes back finds the row they came from.
    arrive.current?.()
    const by = slide.current
    slide.current = 0
    if (!by || !rows.current || still()) return
    const side = getComputedStyle(rows.current).direction === "rtl" ? -by : by
    rows.current.animate({ translate: [`${side * 1.5}rem 0`, "0 0"], opacity: [0, 1] }, quick)
  }, [level])

  const canEnter = (one: LevelOption) => levels.in(one.id).length > 0 && (isSearch || one !== here)
  const press = (one: LevelOption) => {
    if (canEnter(one)) enter(one.id)
    else if (!one.blocked) onChoose(one.id)
  }
  const type = (text: string) => {
    setQuery(text)
    setAt(undefined)
    setFirst(0)
    box.current!.scrollTop = 0
  }
  return (
    <>
      <span className="flex h-(--control-height) shrink-0 items-center gap-2 rounded-lg bg-bed px-(--control-padding)">
        <SearchIcon className="size-(--icon-size) shrink-0 text-muted-foreground" />
        <input
          ref={input}
          role="combobox"
          aria-label={labels.search}
          aria-expanded="true"
          aria-controls={`${id}-list`}
          aria-activedescendant={now && `${id}-${now.id}`}
          autoComplete="off"
          placeholder={labels.search}
          value={query}
          onChange={(event) => type(event.target.value)}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return
            const isRight = getComputedStyle(event.currentTarget).direction === "rtl"
            const [ahead, behind] = isRight ? ["ArrowLeft", "ArrowRight"] : ["ArrowRight", "ArrowLeft"]
            const by = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0
            if (by) go(index + by)
            else if (event.key === "Enter") {
              if (now) press(now)
            }
            // While there is a text, these keys belong to it.
            else if (!query && event.key === ahead) {
              if (now && canEnter(now)) enter(now.id)
            } else if (!query && (event.key === behind || event.key === "Backspace")) back()
            else if (query && event.key === "Escape") {
              // It empties the field, and does not also close the list.
              event.stopPropagation()
              type("")
            } else return
            event.preventDefault()
          }}
          className="h-full w-full min-w-0 bg-transparent text-base outline-hidden placeholder:text-muted-foreground md:text-sm"
        />
      </span>
      <div className="grid h-(--control-height) shrink-0 items-center px-(--control-padding) *:col-start-1 *:row-start-1">
        <ol
          data-off={isSearch ? "" : undefined}
          inert={isSearch}
          className="flex min-w-0 items-center gap-1 text-muted-foreground transition-opacity duration-200 data-off:opacity-0 motion-reduce:transition-none"
        >
          {[undefined, ...way].map((one, place) => {
            const isHere = place === way.length
            const name = one?.name ?? labels.top
            return (
              <li
                key={one?.id ?? ""}
                className={cn(
                  "flex min-w-0 items-center gap-1 transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0",
                  // The nearest levels keep their names the longest.
                  isHere ? "shrink" : "shrink-[4]",
                )}
              >
                {place > 0 && <ChevronRightIcon className="size-3 shrink-0 rtl:rotate-180" />}
                {isHere ? (
                  <span aria-current="true" className="truncate font-medium text-foreground">
                    {name}
                  </span>
                ) : (
                  <button
                    type="button"
                    title={name}
                    onClick={() => enter(one?.id, way[place]?.id)}
                    className="-mx-1 min-w-5 cursor-default truncate rounded-md px-1 py-1 transition-colors duration-200 outline-hidden hover:bg-foreground/6 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
                  >
                    {name}
                  </button>
                )}
              </li>
            )
          })}
        </ol>
        <span
          ref={smoothText}
          role="status"
          data-on={isSearch && list.length > 0 ? "" : undefined}
          className="text-muted-foreground tabular-nums opacity-0 transition-opacity duration-200 data-on:opacity-100 motion-reduce:transition-none"
        >
          {isSearch ? labels.found(number.format(list.length)) : ""}
        </span>
      </div>
      <div
        ref={box}
        id={`${id}-list`}
        role="listbox"
        aria-label={label}
        tabIndex={-1}
        onScroll={({ currentTarget: view }) =>
          setFirst(Math.floor(view.scrollTop / (view.scrollHeight / Math.max(1, list.length))))
        }
        // As high as the fullest level needs, so that it stays the same on the whole way.
        style={{ height: `calc(${clamp(levels.most + (labels.whole ? 1 : 0), 5, 7)} * ${heights.level})` }}
        className="relative shrink-0 overflow-x-clip overflow-y-auto overscroll-contain outline-hidden"
      >
        <div
          ref={rows}
          role="presentation"
          style={{ height: `calc(${list.length} * ${height})` }}
          className="relative isolate w-full"
        >
          <Mark under="[data-highlighted]" className="rounded-lg" />
          {list.slice(from, from + 8 + 2 * spare).map((one, place) => {
            const isIn = canEnter(one)
            const isWhole = !isSearch && one === here
            const isOn = one.id === value
            return (
              <div
                key={one.id}
                id={`${id}-${one.id}`}
                role="option"
                aria-selected={isOn}
                aria-disabled={one.blocked && !isIn ? true : undefined}
                aria-posinset={from + place + 1}
                aria-setsize={list.length}
                data-highlighted={one === now ? "" : undefined}
                onPointerMove={() => one.id !== now?.id && setAt(one.id)}
                onPointerDown={(event) => event.preventDefault()}
                onClick={() => press(one)}
                style={{ height: `calc(${height})`, top: `calc(${from + place} * ${height})` }}
                className="absolute inset-x-0 flex cursor-default items-center gap-3 px-(--control-padding) select-none"
              >
                <span className="min-w-0 flex-1 leading-tight">
                  <span
                    className={cn(
                      "block truncate transition-colors duration-200 motion-reduce:transition-none",
                      one.blocked && !isIn && "text-muted-foreground",
                      (isOn || isWhole) && "font-medium",
                    )}
                  >
                    {isWhole ? labels.whole!(one.name) : one.name}
                    {one.note && !isWhole && (
                      <>
                        {" "}
                        <span className="ps-1 text-muted-foreground">{one.note}</span>
                      </>
                    )}
                  </span>
                  {isSearch && (
                    <span className="block truncate text-xs text-muted-foreground">
                      {levels
                        .wayTo(one.id)
                        .slice(0, -1)
                        .map(({ name }) => name)
                        .join(" / ") || labels.top}
                    </span>
                  )}
                </span>
                {one.blocked && !isIn ? (
                  <span className="max-w-1/2 shrink-0 truncate text-xs text-warning">{one.blocked}</span>
                ) : (
                  isIn && (
                    <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                      {labels.inside(number.format(levels.in(one.id).length))}
                      <ChevronRightIcon className="size-(--icon-size) rtl:rotate-180" />
                    </span>
                  )
                )}
                {isOn && !isIn && <CheckIcon className="size-(--icon-size) shrink-0" />}
              </div>
            )
          })}
        </div>
        {list.length === 0 && (
          <p className="absolute inset-0 grid place-items-center px-3 text-center text-pretty text-muted-foreground transition-opacity duration-200 starting:opacity-0 motion-reduce:transition-none">
            {labels.none}
          </p>
        )}
      </div>
      {!labels.whole && labels.lowest && (
        <p className="shrink-0 px-(--control-padding) pt-2 pb-1.5 text-xs text-pretty text-muted-foreground">
          {labels.lowest}
        </p>
      )}
    </>
  )
}

/** Chooses something that lies several levels deep. It goes level by level, the way is always seen, and a search finds all of them with their way. */
function LevelSelect({
  label,
  options,
  value: given,
  defaultValue,
  onValueChange,
  locale,
  labels,
  help,
  error,
  name,
  disabled,
  className,
}: LevelSelectProps) {
  const id = React.useId()
  const root = React.useRef<HTMLDivElement>(null)
  // Each time it opens, it begins again, also while the last list still fades away.
  const [opened, setOpened] = React.useState(0)
  const [isOpen, setOpen] = React.useState(false)
  const [known, change] = useFieldValue<string | null>(root, given, defaultValue, onValueChange)
  const value = known ?? null
  const levels = React.useMemo(() => levelsOf(options), [options])
  const way = levels.wayTo(value ?? undefined)
  const chosen = way.at(-1)
  return (
    <Field name={name} invalid={Boolean(error)} disabled={disabled} className={cn("min-w-0", className)}>
      <FieldLabel>{label}</FieldLabel>
      <div ref={root} data-slot="level-select">
        <Popover
          open={isOpen}
          onOpenChange={(next) => {
            setOpen(next)
            if (next) setOpened(opened + 1)
          }}
        >
          <FieldPrimitive.Control
            value={value ?? ""}
            render={(props) => {
              const {
                name: fieldName,
                value: text,
                defaultValue: _,
                onChange: __,
                ref,
                ...field
              } = props as React.ComponentProps<"input">
              return (
                <>
                  <PopoverTrigger
                    {...(field as object)}
                    ref={ref as React.Ref<HTMLButtonElement>}
                    // The name needs both parts: what the field is, and what it holds.
                    aria-labelledby={`${field["aria-labelledby"] ?? ""} ${id}-text`}
                    className="group/level well flex h-(--control-height) w-full min-w-0 cursor-default items-center gap-2 rounded-lg px-(--control-padding) text-start text-sm text-foreground select-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <span ref={smoothText} id={`${id}-text`} className="min-w-0 flex-1 truncate">
                      {chosen ? (
                        <>
                          {chosen.name} <span className="ps-1 text-muted-foreground empty:hidden">{chosen.note}</span>
                        </>
                      ) : (
                        <span className="text-muted-foreground">{labels.placeholder}</span>
                      )}
                    </span>
                    <ChevronDownIcon className="size-(--icon-size) shrink-0 text-muted-foreground transition-transform duration-200 group-data-popup-open/level:rotate-180 motion-reduce:transition-none" />
                  </PopoverTrigger>
                  {fieldName && <input type="hidden" name={fieldName} value={text} disabled={field.disabled} />}
                </>
              )
            }}
          />
          <PopoverContent align="start" aria-label={label} className="w-[max(var(--anchor-width),22rem)] gap-0 p-1.5">
            <LevelList
              key={opened}
              id={id}
              label={label}
              labels={labels}
              locale={locale}
              levels={levels}
              value={value}
              onChoose={(next) => {
                setOpen(false)
                if (next !== value) change(next)
              }}
            />
          </PopoverContent>
        </Popover>
      </div>
      <FieldDescription>
        <span ref={smoothText} className="block min-h-lh">
          {way.length > 1
            ? way
                .slice(0, -1)
                .map((one) => one.name)
                .join(" / ")
            : help}
        </span>
      </FieldDescription>
      {error ? <FieldError match>{error}</FieldError> : <FieldError />}
    </Field>
  )
}

export { type LevelOption, LevelSelect, type LevelSelectLabels, type LevelSelectProps }
