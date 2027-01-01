"use client"

import * as React from "react"
import { cn } from "cn"

import {
  asSought,
  dataRows,
  type DataRow,
  findInData,
  firstWords,
  holds,
  isFound,
  outerOf,
  sizeOf,
} from "@/registry/sedef/lib/data-tree"
import { FindField, type FindFieldLabels, Found } from "@/registry/sedef/lib/find-field"
import { ChevronRightIcon } from "@/registry/sedef/lib/icons"
import { useLongList } from "@/registry/sedef/lib/long-list"
import { lightOnMove } from "@/registry/sedef/lib/motion"
import { CopyButton } from "@/registry/sedef/ui/copy-value"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"
import { Switch } from "@/registry/sedef/ui/switch"

interface DataTreeLabels extends FindFieldLabels {
  /** How many stand in a list, such as "12 items". */
  items: (count: number) => string
  /** How many stand in a record, such as "4 fields". */
  fields: (count: number) => string
  /** Such as "3 changes". Needed with before. */
  changes?: (count: number) => string
  /** Names the switch, such as "Only what changed". */
  onlyChanges?: string
  /** Stand at the end of a row that is only in one version. */
  isNew?: string
  isGone?: string
  /** Stands below while no row is chosen, such as "Press a row to see its path". */
  pick: string
  copyPath: string
  copyValue: string
  copied: string
  /** Said when the browser refuses. Such as "Press ⌘C". */
  refused: (keys: string) => string
}
interface DataTreeProps extends Omit<React.ComponentProps<"section">, "children"> {
  /** Names it for screen readers, such as "What the bank sent". */
  label: string
  /** Anything that JSON can hold. Keep the object the same between renders. */
  data: unknown
  /** Another version. What is different is marked. Records in a list are the same when their id is. */
  before?: unknown
  /** The path of the chosen row, such as "lines[2].price". */
  value?: string
  onValueChange?: (path: string) => void
  /** The paths of what is open at first. */
  defaultOpen?: string[]
  /** How many rows can be seen at once. The rest scrolls. */
  rows?: number
  /** Stands there when there is nothing in it. */
  empty?: React.ReactNode
  labels: DataTreeLabels
}

const line = "h-(--line)"
const moves = "motion-reduce:transition-none"

/** A value as it was sent. A text that looks like something else wears quotes. */
const write = (value: unknown) =>
  typeof value === "string"
    ? /^(?:|true|false|null|-?\d+(?:\.\d+)?)$/.test(value) || value !== value.trim()
      ? JSON.stringify(value)
      : value
    : String(value)

/** Nested data, such as what another system sent. A closed row says what is in it, a search opens what holds it, and against another version only the difference is marked. */
function DataTree({
  className,
  label,
  data,
  before,
  value,
  onValueChange,
  defaultOpen = [],
  rows: tall = 12,
  empty,
  labels,
  ...props
}: DataTreeProps) {
  const id = React.useId()
  const [opened, setOpened] = React.useState(() => new Set([...defaultOpen, ...outerOf(value ?? "")]))
  /** What was open before somebody began to search. */
  const [kept, setKept] = React.useState<Set<string>>()
  const [own, setOwn] = React.useState<string>()
  const [text, setText] = React.useState("")
  const [hit, setHit] = React.useState(0)
  const [isOnly, setOnly] = React.useState(false)
  const compares = before !== undefined
  const chosen = value ?? own

  const sought = asSought(React.useDeferredValue(text))
  const { found, around } = React.useMemo(() => findInData(data, sought), [data, sought])
  const rows = React.useMemo(
    () =>
      dataRows(data, {
        before: compares ? { value: before } : undefined,
        isOpen: (one) => opened.has(one),
        onlyChanges: isOnly,
      }),
    [data, before, compares, opened, isOnly],
  )
  const list = useLongList(rows.length)
  const at = rows.findIndex((row) => row.id === chosen)
  const row = rows[at]

  const choose = (path: string) => {
    setOwn(path)
    onValueChange?.(path)
  }
  /** A row that has to be seen as soon as it is there. */
  const wanted = React.useRef(chosen)
  React.useLayoutEffect(() => {
    const index = wanted.current === undefined ? -1 : rows.findIndex((one) => one.id === wanted.current)
    if (index < 0) return
    wanted.current = undefined
    list.show(index, true)
  })
  const visit = (index: number) => {
    const path = found.at(index % found.length)
    if (path === undefined) return
    setHit((index + found.length) % found.length)
    setOnly(false)
    if ([...around].some((one) => !opened.has(one))) setOpened(new Set([...opened, ...around]))
    wanted.current = path
    choose(path)
  }
  // What was found opens and is gone to, as soon as somebody stops to type.
  const visitFirst = React.useEffectEvent(() => {
    if (sought) {
      setKept(kept ?? opened)
      visit(0)
    } else if (kept) {
      setOpened(kept)
      setKept(undefined)
    }
  })
  React.useEffect(() => visitFirst(), [sought])

  const fold = (one: DataRow, isOpen: boolean) => {
    const next = new Set(opened)
    if (isOpen) next.add(one.id)
    else next.delete(one.id)
    setOpened(next)
  }
  /** With only the changes left, all that holds one opens. */
  const showOnly = (isOn: boolean) => {
    setOnly(isOn)
    if (!isOn) return
    const all = dataRows(data, { before: { value: before }, isOpen: () => true, onlyChanges: true })
    setOpened(new Set([...opened, ...all.flatMap((one) => (one.isOpen && one.changes ? one.id : []))]))
  }
  const go = (index: number) => {
    const next = rows[Math.max(0, Math.min(rows.length - 1, index))]
    if (!next) return
    choose(next.id)
    list.show(rows.indexOf(next))
  }
  const press = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const isRight = getComputedStyle(event.currentTarget).direction === "rtl"
    const [inward, outward] = isRight ? ["ArrowLeft", "ArrowRight"] : ["ArrowRight", "ArrowLeft"]
    const by = { ArrowDown: 1, ArrowUp: -1, PageDown: tall - 1, PageUp: 1 - tall }[event.key]
    if (by) go(at < 0 ? 0 : at + by)
    else if (event.key === "Home") go(0)
    else if (event.key === "End") go(rows.length - 1)
    else if (row && (event.key === "Enter" || event.key === " ")) {
      if (row.isOpen !== undefined) fold(row, !row.isOpen)
    } else if (row && event.key === inward) {
      if (row.isOpen === false) fold(row, true)
      else if (row.isOpen) go(at + 1)
    } else if (row && event.key === outward) {
      if (row.isOpen) fold(row, false)
      else if (row.parent !== undefined) go(rows.findIndex((one) => one.id === row.parent))
    } else return
    event.preventDefault()
  }
  const count = (one: object) => (Array.isArray(one) ? labels.items : labels.fields)(sizeOf(one))
  const isEmpty = rows.length === 0
  return (
    <section
      data-slot="data-tree"
      aria-label={label}
      className={cn("@container/data flex min-w-0 flex-col gap-(--space-item) text-sm", className)}
      {...props}
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <FindField
          className="flex-1 basis-56"
          value={text}
          onValueChange={setText}
          at={hit}
          count={sought ? found.length : 0}
          onVisit={(by) => visit(hit + by)}
          labels={labels}
        />
        {compares && (
          <label className="flex h-(--control-height) items-center gap-2.5 text-muted-foreground">
            {labels.onlyChanges}
            <Switch checked={isOnly} onCheckedChange={showOnly} />
          </label>
        )}
      </div>
      <div
        ref={list.view}
        onScroll={list.onScroll}
        role="tree"
        tabIndex={0}
        aria-label={label}
        aria-activedescendant={at >= list.first && at < list.last ? `${id}-${at}` : undefined}
        onKeyDown={press}
        style={{ height: `calc(var(--line) * ${tall} + 2 * var(--plate-inset))` }}
        className={cn(
          "relative isolate min-w-0 overflow-x-hidden overflow-y-auto overscroll-contain rounded-2xl bg-bed py-(--plate-inset) outline-hidden transition-shadow duration-200 motion-reduce:transition-none [--line:var(--control-height-sm)] [--step:0.5rem] @lg/data:[--step:1.125rem] focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:[--line:2.5rem] @max-[13rem]/data:[--line:3.25rem] @max-[13rem]/data:pointer-coarse:[--line:3.25rem]",
          moves,
        )}
      >
        <span ref={list.probe} aria-hidden="true" className={cn("invisible absolute", line)} />
        {isEmpty && (
          <div className="absolute inset-0 grid place-items-center p-(--space-inset) text-center text-pretty text-muted-foreground">
            {empty}
          </div>
        )}
        <div role="presentation" style={{ height: rows.length * list.high }} className="relative">
          {at >= 0 && (
            <span
              ref={lightOnMove}
              aria-hidden="true"
              data-slot="data-tree-plate"
              style={{ top: at * list.high }}
              className={cn(
                "nacre absolute inset-x-(--plate-inset) -z-1 rounded-[max(0px,calc(var(--radius)*1.5-var(--plate-inset)))] bg-plate shadow-raised transition-[top,opacity] duration-220 ease-[cubic-bezier(0.2,0.8,0.2,1)] starting:opacity-0",
                line,
                moves,
              )}
            />
          )}
          {rows.slice(list.first, list.last).map((one, index) => {
            const place = list.first + index
            const isOn = place === at
            const isGone = one.id.startsWith("-")
            const isHit = sought !== "" && !isGone && isFound(one.key, one.value, sought)
            const inside = holds(one.value) ? one.value : undefined
            const hollow = !inside && typeof one.value === "object" && one.value !== null ? one.value : undefined
            const said = inside ? firstWords(inside, String).join(", ") : hollow ? count(hollow) : write(one.value)
            const note =
              one.state === "new"
                ? labels.isNew
                : one.state === "gone"
                  ? labels.isGone
                  : inside && one.changes
                    ? labels.changes?.(one.changes)
                    : inside && count(inside)
            return (
              <div
                key={one.id}
                id={`${id}-${place}`}
                role="treeitem"
                aria-level={one.level}
                aria-setsize={one.among}
                aria-posinset={one.at}
                aria-expanded={one.isOpen}
                aria-selected={isOn}
                data-path={one.id}
                onClick={() => {
                  choose(one.id)
                  if (one.isOpen !== undefined) fold(one, !one.isOpen)
                }}
                style={
                  {
                    top: place * list.high,
                    "--in": `calc(0.5rem + var(--step) * ${Math.min(one.level - 1, 10)})`,
                  } as React.CSSProperties
                }
                className={cn(
                  "absolute inset-x-(--plate-inset) grid cursor-default grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-x-3 rounded-[max(0px,calc(var(--radius)*1.5-var(--plate-inset)))] pe-3 transition-[top,opacity,background-color] duration-220 ease-out select-none motion-reduce:transition-none hover:bg-foreground/4 aria-selected:hover:bg-transparent starting:opacity-0 @xl/data:grid-cols-[minmax(0,2fr)_minmax(0,4fr)]",
                  // With very large text, what it holds stands under its name.
                  one.isOpen
                    ? "@max-[13rem]/data:grid-cols-[minmax(0,1fr)_auto]"
                    : "@max-[13rem]/data:content-center @max-[13rem]/data:grid-cols-[minmax(0,1fr)]",
                  line,
                  moves,
                )}
              >
                <span className="flex min-w-0 items-center gap-1 ps-(--in)">
                  <span aria-hidden="true" className="grid size-4 shrink-0 place-items-center text-muted-foreground">
                    {inside && (
                      <ChevronRightIcon
                        className={cn(
                          "size-3.5 transition-transform duration-200",
                          moves,
                          one.isOpen ? "rotate-90" : "rtl:rotate-180",
                        )}
                      />
                    )}
                  </span>
                  <Found
                    isOn={isHit}
                    sought={sought}
                    className={cn(
                      "truncate",
                      inside ? "font-medium" : "text-muted-foreground",
                      isGone && "text-muted-foreground line-through decoration-foreground/35",
                    )}
                  >
                    {String(one.key)}
                  </Found>
                </span>
                <span
                  className={cn(
                    "flex min-w-0 items-baseline gap-x-2",
                    !one.isOpen && "@max-[13rem]/data:ps-[calc(var(--in)+1.25rem)]",
                  )}
                >
                  {one.state === "changed" && (
                    <del className="max-w-1/2 truncate text-muted-foreground decoration-foreground/35">
                      {holds(one.before) ? count(one.before) : write(one.before)}
                    </del>
                  )}
                  {/* What is open does not need to be told as well. */}
                  <Found
                    isOn={isHit && !inside}
                    sought={sought}
                    className={cn(
                      "min-w-0 flex-1 truncate transition-opacity duration-200",
                      moves,
                      (inside || hollow || one.value === null || isGone) && "text-muted-foreground",
                      isGone && !inside && "line-through decoration-foreground/35",
                      one.state === "changed" && "font-medium",
                      one.isOpen && "opacity-0 @max-[13rem]/data:hidden",
                    )}
                  >
                    {said}
                  </Found>
                  {note && (
                    <RollingNumber
                      className={cn(
                        "shrink-0 text-xs",
                        one.state || one.changes ? "font-medium" : "text-muted-foreground",
                      )}
                    >
                      {note}
                    </RollingNumber>
                  )}
                </span>
              </div>
            )
          })}
        </div>
      </div>
      <div className="flex min-h-[calc(3lh+0.25rem)] flex-col gap-x-4 gap-y-2 ps-3 pt-1 @lg/data:flex-row @lg/data:justify-between">
        <div aria-live="polite" className="min-w-0 @lg/data:flex-1">
          {row ? (
            <>
              <p dir="ltr" className="font-mono text-[0.8125rem] font-medium wrap-anywhere rtl:text-end">
                {row.path}
              </p>
              <p className="max-h-[2lh] overflow-y-auto wrap-anywhere whitespace-pre-wrap text-muted-foreground">
                {typeof row.value === "object" && row.value !== null ? count(row.value) : write(row.value)}
              </p>
            </>
          ) : (
            <p className="text-muted-foreground">{isEmpty ? "" : labels.pick}</p>
          )}
        </div>
        <span
          inert={!row}
          className={cn(
            "flex flex-wrap gap-1 self-start transition-opacity @lg/data:shrink-0 duration-200",
            moves,
            !row && "opacity-0",
          )}
        >
          <CopyButton variant="secondary" text={() => row?.path ?? ""} labels={labels}>
            {labels.copyPath}
          </CopyButton>
          <CopyButton
            variant="secondary"
            text={() =>
              typeof row?.value === "string" ? row.value : (JSON.stringify(row?.value, null, 2) ?? String(row?.value))
            }
            labels={labels}
          >
            {labels.copyValue}
          </CopyButton>
        </span>
      </div>
    </section>
  )
}

export { DataTree, type DataTreeLabels, type DataTreeProps }
