"use client"

import * as React from "react"
import { cn } from "cn"

import { ArrowDownIcon, ArrowUpIcon } from "@/registry/sedef/lib/icons"
import { sameLines } from "@/registry/sedef/lib/lines"
import { smoothHeight, still } from "@/registry/sedef/lib/motion"
import { sameWords } from "@/registry/sedef/lib/words"
import { Button } from "@/registry/sedef/ui/button"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"
import { SegmentedControl, SegmentedControlItem } from "@/registry/sedef/ui/segmented-control"

/** One of the two texts. */
interface DifferenceText {
  /** Such as "Version 2, 19 October". */
  name: string
  text: string
}
interface DifferenceLabels {
  /** Names the choice between the two views. */
  view: string
  beside: string
  stacked: string
  /** Such as "Change 2 of 5". */
  change: (at: number, count: number) => string
  previous: string
  next: string
  /** A stretch that is folded, such as "5 lines are the same". */
  same: (lines: number) => string
  /** Beside a line that is new, such as "not there yet". */
  missing: string
  /** Beside a line that is gone, such as "taken out". */
  gone: string
  /** Shows the changes that are not drawn yet, such as "Show 200 more changes". */
  more: (count: number) => string
  /** When both texts are the same. */
  none: string
}
interface DifferenceProps extends Omit<React.ComponentProps<"section">, "children"> {
  /** Names it for screen readers, such as "What changed in the contract". */
  label: string
  before: DifferenceText
  after: DifferenceText
  /** How it is shown at first. In little room the two texts always lie one under the other. */
  defaultView?: "beside" | "stacked"
  labels: DifferenceLabels
}

interface Row {
  before?: string
  after?: string
}
interface Group {
  id: number
  /** The same on both sides, or one changed line. */
  isSame: boolean
  rows: Row[]
  /** Which change it is, counted from 0. */
  change: number
}
/** So many changes are drawn at once, and so many lines of a stretch that is opened. */
const some = 200
const folded: Record<number, number> = {}

/** Which lines stand beside which. Between two that are the same, the changed ones are paired in their order. */
function groupsOf(before: string[], after: string[]) {
  const all: Group[] = []
  let [i, j, change] = [0, 0, 0]
  for (const [a, b] of [...sameLines(before, after), [before.length, after.length] as const]) {
    while (i < a || j < b) {
      const row = { before: i < a ? before[i++] : undefined, after: j < b ? after[j++] : undefined }
      // Each changed line is a stop of its own.
      all.push({ id: all.length, isSame: false, rows: [row], change: change++ })
    }
    if (a >= before.length) break
    const row = { before: before[i++], after: after[j++] }
    const last = all.at(-1)
    if (last?.isSame) last.rows.push(row)
    else all.push({ id: all.length, isSame: true, rows: [row], change: -1 })
  }
  return { groups: all, changes: change }
}
/** Words, numbers with their unit, spaces and signs, so that "€1,240." and "€1,250." differ in one piece. */
const piecesOf = (text: string) =>
  text.match(/\s+|\p{Sc}?\d[\d.,]*\d%?|\p{Sc}?\d%?|[\p{L}\p{M}][\p{L}\p{M}\p{N}'’-]*|[^\s]/gu) ?? []

/** The words of one side. Only those that are not on the other side are dark. */
const Side = React.memo(function Side({ text, other, isNew }: { text: string; other?: string; isNew: boolean }) {
  const [own, others] = [piecesOf(text), piecesOf(other ?? "")]
  const pairs = isNew ? sameWords(others, own) : sameWords(own, others)
  const same = new Set(pairs.map((pair) => pair[isNew ? 1 : 0]))
  const runs: { text: string; isSame: boolean }[] = []
  own.forEach((piece, index) => {
    const isBetween = index > 0 && index < own.length - 1 && !same.has(index - 1) && !same.has(index + 1)
    // A space between two changed words belongs to them.
    const isSame = same.has(index) && !(isBetween && !piece.trim())
    const last = runs.at(-1)
    if (last?.isSame === isSame) last.text += piece
    else runs.push({ text: piece, isSame })
  })
  return runs.map((run, index) =>
    run.isSame ? (
      <span key={index} className="text-muted-foreground">
        {run.text}
      </span>
    ) : isNew ? (
      <ins key={index} className="font-medium text-foreground no-underline">
        {run.text}
      </ins>
    ) : (
      <del key={index} className="font-medium text-foreground decoration-foreground/50 decoration-1">
        {run.text}
      </del>
    ),
  )
})

/** What changed between two texts. The rest steps back, and long stretches without a change are folded. */
function Difference({ label, before, after, defaultView = "beside", labels, className, ...props }: DifferenceProps) {
  const [view, setView] = React.useState<string>(defaultView)
  const { groups, changes } = React.useMemo(() => {
    const lines = (text: string) => text.replace(/\r\n?/g, "\n").split("\n")
    return groupsOf(lines(before.text), lines(after.text))
  }, [before.text, after.text])
  // What was opened and where somebody was belongs to these two texts.
  const [mine, setMine] = React.useState({ groups, open: folded, at: 0, drawn: some })
  const { open, at, drawn } = mine.groups === groups ? mine : { open: folded, at: 0, drawn: some }
  const put = (change: Partial<typeof mine>) => setMine({ groups, open, at, drawn, ...change })
  const [plate, setPlate] = React.useState({ top: 0, height: 0 })
  const box = React.useRef<HTMLDivElement>(null)
  const goal = React.useRef(false)
  const isBeside = view === "beside"
  React.useLayoutEffect(() => {
    const find = () => box.current?.querySelector<HTMLElement>(`[data-change="${at}"]`)
    const measure = () => {
      const row = find()
      if (row) setPlate({ top: row.offsetTop, height: row.offsetHeight })
    }
    measure()
    if (goal.current) find()?.scrollIntoView({ block: "nearest", behavior: still() ? "auto" : "smooth" })
    goal.current = false
    const observer = new ResizeObserver(measure)
    observer.observe(box.current!)
    return () => observer.disconnect()
  }, [at, view, open, drawn, groups])
  const go = (next: number) => {
    const to = (next + changes) % changes
    goal.current = true
    put({ at: to, drawn: Math.max(drawn, Math.ceil((to + 1) / some) * some) })
  }
  const last = groups.findIndex(({ change }) => change >= drawn)
  const shown = last < 0 ? groups : groups.slice(0, last)
  const pair = cn("grid gap-x-8", isBeside && "@xl:grid-cols-2")
  const fold =
    "mx-(--plate-inset) flex min-h-(--control-height) w-[calc(100%-2*var(--plate-inset))] cursor-default items-center gap-3 rounded-xl px-4 text-start text-xs text-muted-foreground transition-colors duration-200 outline-hidden hover:bg-foreground/4 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset motion-reduce:transition-none"
  return (
    <section
      data-slot="difference"
      aria-label={label}
      className={cn("@container flex min-w-0 flex-col gap-(--space-item) text-sm", className)}
      {...props}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <SegmentedControl
          aria-label={labels.view}
          value={view}
          onValueChange={(next) => setView(next as string)}
          className="@max-xl:hidden"
        >
          <SegmentedControlItem value="beside">{labels.beside}</SegmentedControlItem>
          <SegmentedControlItem value="stacked">{labels.stacked}</SegmentedControlItem>
        </SegmentedControl>
        <span className="flex min-h-(--control-height) flex-1 flex-wrap items-center justify-end gap-1">
          <RollingNumber role="status" className="me-2 text-muted-foreground @max-xl:me-auto @max-xl:ps-3">
            {changes ? labels.change(at + 1, changes) : labels.none}
          </RollingNumber>
          {changes > 0 && (
            <>
              <Button
                variant="ghost"
                size="icon"
                aria-label={labels.previous}
                disabled={changes < 2}
                onClick={() => go(at - 1)}
              >
                <ArrowUpIcon />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label={labels.next}
                disabled={changes < 2}
                onClick={() => go(at + 1)}
              >
                <ArrowDownIcon />
              </Button>
            </>
          )}
        </span>
      </div>
      <div className="rounded-2xl bg-bed py-(--plate-inset)">
        <div className={cn(pair, "px-5 py-2 text-xs text-muted-foreground")}>
          <p>
            <del className="no-underline">{before.name}</del>
          </p>
          <p>
            <ins className="font-medium text-foreground no-underline">{after.name}</ins>
          </p>
        </div>
        <div ref={smoothHeight}>
          <div ref={box} className="relative isolate leading-relaxed">
            <span
              aria-hidden="true"
              style={plate}
              className={cn(
                "absolute inset-x-(--plate-inset) -z-1 rounded-xl bg-plate shadow-raised transition-[top,height] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
                !changes && "opacity-0",
              )}
            />
            {shown.map((group) => {
              // One or two lines are shorter than the words that would fold them.
              const seen = group.isSame && group.rows.length > 2 ? (open[group.id] ?? 0) : group.rows.length
              const rest = group.rows.length - seen
              return (
                <React.Fragment key={group.id}>
                  {group.rows.slice(0, seen).map((row, index) => (
                    <div
                      key={index}
                      data-change={group.isSame ? undefined : group.change}
                      onClick={() => {
                        if (!group.isSame && getSelection()?.isCollapsed !== false) put({ at: group.change })
                      }}
                      className={cn(
                        pair,
                        "px-5 py-2 text-pretty wrap-anywhere",
                        // Only lines that were folded come in. Hundreds of changes at once stay cheap.
                        group.isSame &&
                          group.rows.length > 2 &&
                          "transition-opacity duration-200 starting:opacity-0 motion-reduce:transition-none",
                      )}
                    >
                      {group.isSame ? (
                        <>
                          <p className="min-h-[1lh] text-muted-foreground">{row.before}</p>
                          {isBeside && (
                            <p aria-hidden="true" className="text-muted-foreground @max-xl:hidden">
                              {row.after}
                            </p>
                          )}
                        </>
                      ) : (
                        <>
                          <p className={cn(row.before === undefined && (isBeside ? "@max-xl:hidden" : "hidden"))}>
                            {row.before === undefined ? (
                              <span className="text-muted-foreground italic">{labels.missing}</span>
                            ) : (
                              <Side text={row.before} other={row.after} isNew={false} />
                            )}
                          </p>
                          <p
                            className={cn(
                              row.before !== undefined && (isBeside ? "@max-xl:mt-1.5" : "mt-1.5"),
                              row.after === undefined && "italic",
                            )}
                          >
                            {row.after === undefined ? (
                              <span className="text-muted-foreground">{labels.gone}</span>
                            ) : (
                              <Side text={row.after} other={row.before} isNew />
                            )}
                          </p>
                        </>
                      )}
                    </div>
                  ))}
                  {rest > 0 && (
                    <button
                      type="button"
                      onClick={() => put({ open: { ...open, [group.id]: seen + some } })}
                      className={fold}
                    >
                      <span aria-hidden="true" className="flex shrink-0 flex-col gap-1">
                        {[0, 1, 2].map((line) => (
                          <span key={line} className="h-0.5 w-4 rounded-full bg-foreground/25" />
                        ))}
                      </span>
                      {labels.same(rest)}
                    </button>
                  )}
                </React.Fragment>
              )
            })}
            {changes > drawn && (
              <button type="button" onClick={() => put({ drawn: drawn + some })} className={cn(fold, "font-medium")}>
                {labels.more(Math.min(some, changes - drawn))}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export { Difference, type DifferenceLabels, type DifferenceProps, type DifferenceText }
