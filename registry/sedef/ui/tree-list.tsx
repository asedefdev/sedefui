"use client"

import * as React from "react"
import { cn } from "cn"

import { ChevronRightIcon } from "@/registry/sedef/lib/icons"
import { passLight, still } from "@/registry/sedef/lib/motion"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

/** One row, with the rows inside it. */
interface TreeListItem {
  id: string
  name: string
  /** Its amount, with everything inside it. */
  value?: number
  /** The same amount at the time it is compared with. */
  before?: number
  /** In the order they are shown. When that changes, the rows go to their new places. */
  inside?: TreeListItem[]
  /** For one that holds all the others. It cannot be folded, and takes no room at their side. */
  alwaysOpen?: boolean
}

interface TreeListProps {
  className?: string
  /** Names the list for screen readers, such as "Places". */
  label: string
  items: TreeListItem[]
  /** The id of the chosen one. When the app chooses one that is folded away, the list opens up to it. */
  value?: string
  /** Without it, nothing can be chosen, and a click on a row folds it. */
  onValueChange?: (id: string) => void
  /** The ids of those that are open. Pass both to keep them yourself. */
  open?: string[]
  defaultOpen?: string[]
  onOpenChange?: (ids: string[]) => void
  /** Writes the amounts. */
  format?: (value: number) => string
}

interface Row extends TreeListItem {
  level: number
  indent: number
  parent?: Row
  at: number
  isShown: boolean
  isOpen: boolean
}

/** The ids of those around an item, or nothing when it is not there. */
function around(items: TreeListItem[], id: string): string[] | undefined {
  for (const item of items) {
    if (item.id === id) return []
    const inner = around(item.inside ?? [], id)
    if (inner) return [item.id, ...inner]
  }
}

const corner = "rounded-[max(0px,calc(var(--radius)*1.5-var(--plate-inset)))]"
const line = "calc(var(--plate-inset) + var(--row-height) * "

/** Moves the plate to another row. To a new choice it goes with its front edge first, and light passes. When rows only make room, it goes with them. */
function usePlate(at: number, value: string | undefined) {
  const plate = React.useRef<HTMLSpanElement>(null)
  const last = React.useRef({ at, value })
  const running = React.useRef<Animation>(undefined)
  React.useLayoutEffect(() => {
    const before = last.current
    last.current = { at, value }
    const element = plate.current
    if (!element || before.at < 0 || at < 0 || (before.at === at && before.value === value)) return
    const isMoving = running.current?.playState === "running"
    const from = isMoving
      ? { top: `${element.offsetTop}px`, height: `${element.offsetHeight}px` }
      : { top: `${line}${before.at})`, height: "var(--row-height)" }
    running.current?.cancel()
    if (still()) return
    const to = { top: `${line}${at})`, height: "var(--row-height)" }
    const by = at - before.at
    const isChoice = before.value !== value
    // Early on it has reached the new row, and is still leaving the old one.
    const middle = {
      offset: 0.35,
      top: `${line}${by > 0 ? before.at + by * 0.3 : at})`,
      height: `calc(var(--row-height) * ${1 + Math.abs(by) * 0.7})`,
    }
    if (by !== 0)
      running.current = element.animate(
        isChoice ? [from, middle, to] : [from, to],
        isChoice ? { duration: 320, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" } : { duration: 250, easing: "ease-out" },
      )
    if (isChoice) passLight(element)
  }, [at, value])
  return plate
}

/** Things inside things, each with the amount of all that is in it. Up to a few hundred. */
function TreeList({
  className,
  label,
  items,
  value,
  onValueChange,
  open,
  defaultOpen = [],
  onOpenChange,
  format = String,
}: TreeListProps) {
  const [own, setOwn] = React.useState(() => [
    ...defaultOpen,
    ...(value === undefined ? [] : (around(items, value) ?? [])),
  ])
  const opened = open ?? own
  const setOpened = (ids: string[]) => {
    setOwn(ids)
    onOpenChange?.(ids)
  }
  const [focus, setFocus] = React.useState<string>()
  const list = React.useRef<HTMLDivElement>(null)

  // Chosen from somewhere else, it comes out of what holds it.
  const last = React.useRef(value)
  React.useEffect(() => {
    if (last.current === value) return
    last.current = value
    const missing = value === undefined ? [] : (around(items, value) ?? []).filter((id) => !opened.includes(id))
    if (missing.length > 0) setOpened([...opened, ...missing])
  })

  const rows: Row[] = []
  let next = 0
  const walk = (inside: TreeListItem[], level: number, indent: number, parent?: Row) => {
    for (const item of inside) {
      const isShown = !parent || (parent.isShown && parent.isOpen)
      // One that is folded away waits behind the row that holds it, and comes out of it.
      const row: Row = {
        ...item,
        level,
        indent,
        parent,
        isShown,
        isOpen: item.alwaysOpen || opened.includes(item.id),
        at: isShown ? next++ : parent!.at,
      }
      rows.push(row)
      walk(item.inside ?? [], level + 1, item.alwaysOpen ? indent : indent + 1, row)
    }
  }
  walk(items, 1, 0)

  const shown = rows.filter((row) => row.isShown)
  const chosen = rows.find(({ id }) => id === value)
  // What is chosen stays chosen when it is folded away. The plate then lies on the row that holds it.
  const plate = usePlate(chosen?.at ?? -1, value)
  const current =
    shown.find(({ id }) => id === focus)?.id ?? shown.find(({ at }) => at === chosen?.at)?.id ?? shown[0]?.id
  const most = Math.max(1e-9, ...rows.flatMap((row) => [row.value ?? 0, row.before ?? 0]))
  const amounts = rows.flatMap((row) => (row.value === undefined ? [] : [format(row.value).length]))
  const hasFolds = rows.some((row) => row.inside?.length && !row.alwaysOpen)
  const hasBars = rows.some((row) => row.value !== undefined && row.value > 0)

  const canFold = (row: Row) => Boolean(row.inside?.length) && !row.alwaysOpen
  const fold = (row: Row, isOpen: boolean) =>
    setOpened(isOpen ? [...opened, row.id] : opened.filter((id) => id !== row.id))
  const use = (row: Row) => {
    setFocus(row.id)
    if (onValueChange) onValueChange(row.id)
    else if (canFold(row)) fold(row, !row.isOpen)
  }
  const go = (row: Row | undefined) => {
    if (!row) return
    setFocus(row.id)
    list.current!.querySelector<HTMLElement>(`[data-id="${CSS.escape(row.id)}"]`)?.focus()
  }
  const onKeyDown = (event: React.KeyboardEvent, row: Row) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const index = shown.indexOf(row)
    const isRight = getComputedStyle(event.currentTarget).direction === "rtl"
    const [inward, outward] = isRight ? ["ArrowLeft", "ArrowRight"] : ["ArrowRight", "ArrowLeft"]
    const { key } = event
    if (key === "ArrowDown") go(shown[index + 1])
    else if (key === "ArrowUp") go(shown[index - 1])
    else if (key === "Home") go(shown[0])
    else if (key === "End") go(shown.at(-1))
    else if (key === "Enter" || key === " ") use(row)
    else if (key === inward) {
      if (canFold(row) && !row.isOpen) fold(row, true)
      else if (row.inside?.length) go(shown[index + 1])
    } else if (key === outward) {
      if (canFold(row) && row.isOpen) fold(row, false)
      else go(row.parent)
    } else if (key.length === 1) {
      const letter = key.toLocaleLowerCase()
      go(
        [...shown.slice(index + 1), ...shown.slice(0, index)].find(({ name }) =>
          name.toLocaleLowerCase().startsWith(letter),
        ),
      )
    } else return
    event.preventDefault()
  }

  return (
    <div
      ref={list}
      role="tree"
      aria-label={label}
      data-slot="tree-list"
      style={{ height: `calc(var(--row-height) * ${shown.length} + 2 * var(--plate-inset))` }}
      className={cn(
        "@container/tree relative isolate min-w-0 overflow-clip rounded-2xl bg-bed text-sm transition-[height] duration-250 ease-out motion-reduce:transition-none",
        className,
      )}
    >
      {chosen && (
        <span
          ref={plate}
          aria-hidden="true"
          data-slot="tree-list-plate"
          style={{ top: `${line}${chosen.at})` }}
          className={cn(
            "nacre absolute inset-x-(--plate-inset) -z-1 h-(--row-height) bg-plate shadow-raised transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0",
            corner,
          )}
        />
      )}
      {rows.map((row) => (
        <div
          key={row.id}
          role="treeitem"
          data-slot="tree-list-item"
          data-id={row.id}
          aria-level={row.level}
          aria-expanded={canFold(row) ? row.isOpen : undefined}
          aria-selected={onValueChange ? row.id === value : undefined}
          inert={!row.isShown}
          tabIndex={row.id === current ? 0 : -1}
          onKeyDown={(event) => onKeyDown(event, row)}
          onClick={() => use(row)}
          style={{ translate: `0 calc(var(--row-height) * ${row.at})` }}
          className={cn(
            "group/row absolute inset-x-(--plate-inset) top-(--plate-inset) flex h-(--row-height) cursor-default items-center gap-2 pe-(--control-padding) text-muted-foreground transition-[translate,opacity,color,background-color] duration-250 ease-out outline-hidden select-none hover:bg-foreground/4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-selected:hover:bg-transparent aria-selected:font-medium aria-selected:text-foreground motion-reduce:transition-none",
            corner,
            !row.isShown && "opacity-0",
          )}
        >
          <span
            className="flex min-w-0 flex-1 items-center gap-1"
            style={{ paddingInlineStart: `calc(${row.indent} * 1rem + 0.25rem)` }}
          >
            {canFold(row) ? (
              // The arrow keys do the same for the row, so this one is for the pointer only.
              <span
                data-slot="tree-list-fold"
                onClick={(event) => {
                  event.stopPropagation()
                  fold(row, !row.isOpen)
                }}
                className="grid size-6 shrink-0 place-items-center rounded-sm transition-colors duration-200 hover:bg-bed hover:text-foreground motion-reduce:transition-none"
              >
                <ChevronRightIcon
                  className={cn(
                    "size-3.5 transition-transform duration-200 motion-reduce:transition-none",
                    row.isOpen ? "rotate-90" : "rtl:rotate-180",
                  )}
                />
              </span>
            ) : (
              <span className={cn("shrink-0", hasFolds && !row.alwaysOpen ? "w-6" : "w-1")} />
            )}
            <span title={row.name} className="truncate">
              {row.name}
            </span>
          </span>
          {row.value !== undefined && (
            <>
              {hasBars && (
                <span
                  aria-hidden="true"
                  className="relative h-3 w-14 shrink-0 @max-[13.5rem]/tree:hidden @xs/tree:w-20"
                >
                  {row.before !== undefined && (
                    <span
                      data-slot="tree-list-before"
                      style={{ width: `${(Math.max(0, row.before) / most) * 100}%` }}
                      className="absolute inset-y-0 start-0 rounded-e-[calc(3px*min(1,var(--corner)*4))] bg-foreground/15 transition-[width] duration-300 ease-out motion-reduce:transition-none"
                    />
                  )}
                  <span
                    data-slot="tree-list-share"
                    style={{ width: `${(Math.max(0, row.value) / most) * 100}%` }}
                    className="absolute inset-y-1 start-0 rounded-e-[calc(2px*min(1,var(--corner)*4))] bg-foreground/55 transition-[width,background-color] duration-300 ease-out group-aria-selected/row:bg-brand motion-reduce:transition-none"
                  />
                </span>
              )}
              <RollingNumber
                style={{ minWidth: `${Math.max(...amounts)}ch` }}
                className="shrink-0 text-end whitespace-nowrap"
              >
                {format(row.value)}
              </RollingNumber>
            </>
          )}
        </div>
      ))}
    </div>
  )
}

export { TreeList, type TreeListItem }
