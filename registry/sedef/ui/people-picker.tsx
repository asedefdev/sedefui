"use client"

import * as React from "react"
import { cn } from "cn"

import { SearchIcon, XIcon } from "@/registry/sedef/lib/icons"
import { Mark } from "@/registry/sedef/lib/mark"
import { fadeOrder, smoothHeight } from "@/registry/sedef/lib/motion"
import { lettersOf, plainOf } from "@/registry/sedef/lib/names"
import { plateCorner } from "@/registry/sedef/lib/plate"
import { Avatar, AvatarFallback, AvatarGroup, AvatarImage, type AvatarTone } from "@/registry/sedef/ui/avatar"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

/** Somebody who can be chosen: a person, a team or an agent. */
interface Pickable {
  id: string
  name: string
  kind: "person" | "team" | "agent"
  /** Says who that is, such as "Finance director". */
  note?: string
  /** The address of a picture. */
  image?: string
  /** The tone of an agent. */
  tone?: AvatarTone
  /** The names of some who are in the team. */
  members?: string[]
  /** What this one may do, such as "up to €250,000". */
  may?: string
  /** Why this one cannot be chosen, such as "signs up to €10,000 only" or "away until 4 January". */
  blocked?: string
  /** Somebody can give the right that is missing. */
  canAsk?: boolean
}
interface PeoplePickerLabels {
  /** Stands in the empty field, such as "A person, a team or an agent". */
  placeholder: string
  /** Stands there when somebody is chosen already, such as "Somebody else". */
  another?: string
  /** Such as "chosen". */
  chosen: string
  /** Asks for the right that somebody lacks. */
  ask?: string
  /** Names the button that takes somebody out. */
  remove: (name: string) => string
  /** How many can be chosen, such as "4 of 9 can sign this". */
  able: (able: string, all: string) => string
  /** Nobody has this name. */
  none: string
  /** While the app still reads who there is. */
  loading?: string
}
interface PeoplePickerProps extends Omit<React.ComponentProps<"div">, "children" | "ref"> {
  /** The question, such as "Who should approve it?". */
  label: string
  /** What it is for, at the end of the same line, such as "for €84,000". */
  purpose?: React.ReactNode
  options: Pickable[]
  /** The ids of those who are chosen. */
  value: string[]
  onValueChange: (value: string[]) => void
  /** How many can be chosen. With 1, the next one takes the place of the last. */
  max?: number
  /** Somebody who cannot be chosen was pressed. Say why, or ask for the right. */
  onBlocked?: (option: Pickable) => void
  loading?: boolean
  /** The user's language, for the numbers. */
  locale: string
  labels: PeoplePickerLabels
}

function Face({ one, isSmall }: { one: Pickable; isSmall?: boolean }) {
  if (one.kind === "team")
    return (
      <AvatarGroup aria-label={one.name} className="shrink-0">
        {(one.members ?? [one.name]).slice(0, isSmall ? 2 : 3).map((name) => (
          <Avatar key={name} size="sm">
            <AvatarFallback>{lettersOf(name)}</AvatarFallback>
          </Avatar>
        ))}
      </AvatarGroup>
    )
  return (
    <Avatar size={isSmall ? "sm" : "default"} kind={one.kind} tone={one.tone} cut={3}>
      {one.image && <AvatarImage src={one.image} />}
      <AvatarFallback>{one.kind === "agent" ? [...one.name][0] : lettersOf(one.name)}</AvatarFallback>
    </Avatar>
  )
}

/** How tall a row is, as CSS. */
const height = "var(--one)"
/** Rows that are drawn above and below those that are seen. */
const spare = 6

/** Chooses people, teams and agents. People are round, agents are tiles, and who may not do it says so before being chosen. */
function PeoplePicker({
  className,
  label,
  purpose,
  options,
  value,
  onValueChange,
  max = Infinity,
  onBlocked,
  loading = false,
  locale,
  labels,
  ...props
}: PeoplePickerProps) {
  const id = React.useId()
  const [query, setQuery] = React.useState("")
  const [at, setAt] = React.useState<string>()
  const [first, setFirst] = React.useState(0)
  const box = React.useRef<HTMLDivElement>(null)
  const number = new Intl.NumberFormat(locale)

  // Read once, so that typing stays fast in a company of a hundred thousand.
  const known = React.useMemo(
    () => options.map((one) => ({ one, text: plainOf(`${one.name} ${one.note ?? ""}`) })),
    [options],
  )
  const { list, able } = React.useMemo(() => {
    const words = plainOf(query).split(/\s+/).filter(Boolean)
    const found = known.filter(({ text }) => words.every((word) => text.includes(word))).map(({ one }) => one)
    const free = found.filter((one) => !one.blocked)
    return { list: [...free, ...found.filter((one) => one.blocked)], able: free.length }
  }, [known, query])
  const index = Math.max(
    0,
    list.findIndex((one) => one.id === at),
  )
  const now = list[index]
  const from = Math.max(0, Math.min(first, list.length - 1) - spare)
  const chosen = value.flatMap((one) => options.find((other) => other.id === one) ?? [])

  const rowHeight = () => box.current!.scrollHeight / Math.max(1, list.length)
  const type = (text: string) => {
    setQuery(text)
    setAt(undefined)
    setFirst(0)
    box.current!.scrollTop = 0
  }
  const go = (next: number) => {
    const to = (next + list.length) % list.length
    setAt(list[to]!.id)
    const [row, view] = [rowHeight(), box.current!]
    const top = Math.min(to * row, Math.max(view.scrollTop, (to + 1) * row - view.clientHeight))
    view.scrollTop = top
    setFirst(Math.floor(top / row))
  }
  const take = (one: string) => onValueChange(value.filter((other) => other !== one))
  const choose = (one: Pickable) => {
    if (one.blocked) return onBlocked?.(one)
    if (value.includes(one.id)) take(one.id)
    else if (value.length < max) onValueChange([...value, one.id])
    else onValueChange([...value.slice(0, max - 1), one.id])
    if (query) type("")
  }
  return (
    <div
      data-slot="people-picker"
      className={cn("@container/people flex min-w-0 flex-col gap-2 text-sm", className)}
      {...props}
    >
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={`${id}-input`} className="min-w-0 font-medium text-pretty">
          {label}
        </label>
        {purpose && <RollingNumber className="shrink-0 text-muted-foreground">{purpose}</RollingNumber>}
      </div>
      <div
        ref={smoothHeight}
        className="flex flex-wrap items-center gap-1 rounded-[calc(var(--control-height)/2*var(--corner)+var(--plate-inset))] bg-bed p-(--plate-inset) transition-shadow duration-200 focus-within:ring-2 focus-within:ring-ring motion-reduce:transition-none"
      >
        <div ref={fadeOrder} className="contents">
          {chosen.map((one) => (
            <span
              key={one.id}
              data-slot="people-picker-chosen"
              className={cn(
                "flex h-(--control-height) max-w-full items-center gap-2 bg-plate ps-1.5 pe-1 font-medium shadow-raised transition-opacity duration-200 starting:opacity-0 motion-reduce:transition-none",
                one.kind === "agent" ? "rounded-xl" : "rounded-full",
              )}
            >
              <Face one={one} isSmall />
              <span className="min-w-0 truncate">{one.name}</span>
              <button
                type="button"
                aria-label={labels.remove(one.name)}
                onClick={() => {
                  take(one.id)
                  document.getElementById(`${id}-input`)?.focus()
                }}
                className="grid size-6 shrink-0 cursor-default place-items-center rounded-full text-muted-foreground transition-colors duration-200 outline-hidden hover:bg-foreground/6 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
              >
                <XIcon className="size-3.5" />
              </button>
            </span>
          ))}
        </div>
        <span className="flex h-(--control-height) min-w-32 flex-1 items-center gap-2 ps-2.5">
          <SearchIcon className="size-(--icon-size) shrink-0 text-muted-foreground" />
          <input
            id={`${id}-input`}
            role="combobox"
            aria-expanded="true"
            aria-controls={`${id}-list`}
            aria-activedescendant={now && `${id}-${now.id}`}
            autoComplete="off"
            placeholder={chosen.length > 0 ? (labels.another ?? labels.placeholder) : labels.placeholder}
            value={query}
            onChange={(event) => type(event.target.value)}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) return
              const by = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0
              if (by && now) {
                event.preventDefault()
                go(index + by)
              }
              if (event.key === "Enter" && now) {
                event.preventDefault()
                choose(now)
              }
              if (event.key === "Backspace" && !query && value.length > 0) onValueChange(value.slice(0, -1))
              if (event.key === "Escape" && query) {
                // It empties the field, and does not also close what this stands in.
                event.stopPropagation()
                type("")
              }
            }}
            className="h-full w-full min-w-0 bg-transparent text-base outline-hidden placeholder:text-muted-foreground sm:text-sm"
          />
        </span>
      </div>
      <div
        ref={box}
        id={`${id}-list`}
        role="listbox"
        aria-label={label}
        aria-multiselectable={max > 1 || undefined}
        aria-busy={loading || undefined}
        tabIndex={-1}
        onScroll={() => setFirst(Math.floor(box.current!.scrollTop / rowHeight()))}
        // With very large text, how far somebody may sign stands under the name.
        style={{ height: `calc(6 * ${height})` }}
        className="relative -mx-3 overflow-y-auto outline-hidden [--one:calc(var(--row-height)+0.5rem)] @max-[13rem]/people:[--one:calc(var(--row-height)+2.5rem)]"
      >
        <div
          role="presentation"
          style={{ height: `calc(${list.length} * ${height})` }}
          className="relative isolate w-full"
        >
          <Mark under="[data-highlighted]" className={plateCorner} />
          {list.slice(from, from + 6 + 2 * spare).map((one, place) => {
            const isIn = value.includes(one.id)
            const isNow = one === now
            const canAsk = one.canAsk && labels.ask !== undefined
            return (
              <div
                key={one.id}
                id={`${id}-${one.id}`}
                role="option"
                aria-selected={isIn}
                aria-disabled={one.blocked ? true : undefined}
                aria-posinset={from + place + 1}
                aria-setsize={list.length}
                data-highlighted={isNow ? "" : undefined}
                onPointerMove={() => one.id !== now?.id && setAt(one.id)}
                onPointerDown={(event) => event.preventDefault()}
                onClick={() => choose(one)}
                style={{ height: `calc(${height})`, top: `calc(${from + place} * ${height})` }}
                className="absolute inset-x-0 flex cursor-default items-center gap-3 @max-[13rem]/people:flex-wrap @max-[13rem]/people:content-center @max-[13rem]/people:gap-y-0.5 px-3 select-none"
              >
                <span
                  className={cn(
                    "flex w-14 shrink-0 justify-center transition-opacity duration-200 motion-reduce:transition-none",
                    one.blocked && "opacity-45",
                  )}
                >
                  <Face one={one} />
                </span>
                <span className="min-w-0 flex-1 leading-tight @max-[13rem]/people:basis-[calc(100%-4.25rem)]">
                  <span
                    className={cn(
                      "block truncate font-medium transition-colors duration-200 motion-reduce:transition-none",
                      one.blocked && "text-muted-foreground",
                    )}
                  >
                    {one.name}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">{one.note}</span>
                </span>
                <span className="grid max-w-1/2 shrink-0 items-center justify-items-end text-end text-xs @max-[13rem]/people:max-w-full @max-[13rem]/people:basis-full @max-[13rem]/people:justify-items-start @max-[13rem]/people:ps-17 @max-[13rem]/people:text-start *:col-start-1 *:row-start-1">
                  {one.blocked ? (
                    <>
                      <span
                        className={cn(
                          "text-pretty text-warning transition-opacity duration-200 motion-reduce:transition-none",
                          isNow && canAsk && "opacity-0",
                        )}
                      >
                        {one.blocked}
                      </span>
                      {canAsk && (
                        <span
                          className={cn(
                            "font-medium transition-opacity duration-200 motion-reduce:transition-none",
                            !isNow && "opacity-0",
                          )}
                        >
                          {labels.ask}
                        </span>
                      )}
                    </>
                  ) : (
                    <RollingNumber className={isIn ? "font-medium" : "text-muted-foreground"}>
                      {isIn ? labels.chosen : one.may}
                    </RollingNumber>
                  )}
                </span>
              </div>
            )
          })}
        </div>
        {list.length === 0 && (
          <p className="absolute inset-0 grid place-items-center px-3 text-center text-pretty text-muted-foreground transition-opacity duration-200 starting:opacity-0 motion-reduce:transition-none">
            {loading ? labels.loading : labels.none}
          </p>
        )}
      </div>
      <p role="status" className="min-h-[1lh] text-muted-foreground">
        <RollingNumber>
          {list.length > 0 ? labels.able(number.format(able), number.format(list.length)) : ""}
        </RollingNumber>
      </p>
    </div>
  )
}

export { PeoplePicker, type PeoplePickerLabels, type PeoplePickerProps, type Pickable }
