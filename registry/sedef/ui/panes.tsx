"use client"

import * as React from "react"
import { cn } from "cn"

import { fitPanes, type PanePlace, type PaneSize, pullLine } from "@/registry/sedef/lib/pane-sizes"
import { usePull } from "@/registry/sedef/lib/pull"
import { useSize } from "@/registry/sedef/lib/use-size"

/** One of the areas: its name, the room it needs, its share, and what is in it. */
interface Pane extends PaneSize {
  /** Names it, also while it is closed, such as "Attachments". */
  name: string
  /** Stays as it is while the pane is closed: what was typed or scrolled in it is still there. It scrolls by itself. */
  content: React.ReactNode
}
interface PanesProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** From where the text begins. Two or more of them. */
  panes: readonly Pane[]
  /** Names the line between two of them for screen readers, such as "Between Cases and Letter". */
  divider: (before: string, after: string) => string
  /** The browser remembers under this name how somebody has set them, such as "cases". Without one, they begin anew each time. */
  remember?: string
}

const nothing: PanePlace = { sizes: {}, closed: [], last: [] }
/** How wide a closed one is, and how much lies between two of them, in pixels. */
const [strip, gap, stackedGap] = [44, 20, 8]
/** With less width than this, they stand one below the other, and one of them is open. */
const narrow = 480
/** What an arrow key moves a line by. */
const step = 24

const keyOf = (name: string) => `sedef-panes-${name}`
function readPlace(name: string): PanePlace | undefined {
  try {
    const saved = JSON.parse(localStorage.getItem(keyOf(name)) ?? "") as Partial<PanePlace>
    const { sizes, closed, last } = saved
    if (!sizes || !Array.isArray(closed) || !Array.isArray(last)) return undefined
    if (!Object.values(sizes).every((one) => Number.isFinite(one) && one > 0)) return undefined
    return { sizes, closed, last }
  } catch {
    // Nothing was saved yet, or this browser does not let anything be saved.
    return undefined
  }
}
function writePlace(name: string, place: PanePlace) {
  try {
    if (place === nothing) localStorage.removeItem(keyOf(name))
    else localStorage.setItem(keyOf(name), JSON.stringify(place))
  } catch {
    // Then it is only not remembered.
  }
}

const focusable = ":is(a[href], button, input, select, textarea, [tabindex]):not(:disabled, [tabindex='-1'])"

/** Two or more areas side by side. The lines between them are pulled, one without enough room closes and stands there with its name, and nothing in them is lost. */
function Panes({ panes, divider, remember, className, ...props }: PanesProps) {
  const [root, { width, height }] = useSize<HTMLDivElement>()
  const contents = React.useRef(new Map<string, HTMLDivElement>())
  /** The name goes away once it was pressed, so what it opens takes the focus. */
  const opened = React.useRef<string>(undefined)
  React.useEffect(() => {
    if (opened.current) contents.current.get(opened.current)?.focus({ preventScroll: true })
    opened.current = undefined
  })
  React.useEffect(() => {
    // The keyboard scrolls a pane from something in it. One that only holds text is a stop itself while there is more than can be seen.
    const all = [...contents.current.values()]
    const look = () => {
      for (const one of all)
        one.tabIndex = one.scrollHeight > one.clientHeight + 1 && !one.querySelector(focusable) ? 0 : -1
    }
    const sizes = new ResizeObserver(look)
    for (const one of all) for (const part of [one, ...one.children]) sizes.observe(part)
    return () => sizes.disconnect()
  }, [panes])
  const pull = usePull()
  const [place, setPlace] = React.useState(nothing)
  /** While a line is pulled, the panes follow the hand. */
  const [held, setHeld] = React.useState<{ width: number; isOpen: boolean }[]>()
  const [pulled, setPulled] = React.useState<number>()
  const isKnown = width > 0
  const [isReady, setReady] = React.useState(false)
  React.useLayoutEffect(() => {
    if (remember) setPlace(readPlace(remember) ?? nothing)
  }, [remember])
  React.useEffect(() => {
    // The first widths are simply there. Only what changes later is seen to move.
    if (!isKnown) return
    const frame = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(frame)
  }, [isKnown])

  const isStacked = isKnown && width < narrow
  const between = isStacked ? stackedGap : gap
  const room = (isStacked ? height : width) - between * (panes.length - 1)
  const fitted = isKnown
    ? fitPanes(room, panes, place, strip, isStacked)
    : panes.map(({ size }) => ({ width: size, isOpen: true }))
  const now = held && held.length === panes.length ? held : fitted

  const settle = (next: PanePlace) => {
    setPlace(next)
    if (remember) writePlace(remember, next)
  }
  const open = (id: string) => {
    settle({
      ...place,
      closed: place.closed.filter((one) => one !== id),
      last: [id, ...place.last.filter((one) => one !== id)],
    })
    opened.current = id
  }
  /** Where the panes are after the line behind the one at this index was pulled. */
  const after = (index: number, by: number, isStep = false) => {
    const side = (at: number) => ({ ...fitted[at]!, min: panes[at]!.min })
    const { widths, isOpen } = pullLine(side(index), side(index + 1), by, strip, isStep)
    return fitted.map((one, at) =>
      at === index || at === index + 1 ? { width: widths[at - index]!, isOpen: isOpen[at - index]! } : one,
    )
  }
  const take = (index: number, next: { width: number; isOpen: boolean }[]) => {
    const pair = [index, index + 1]
    const hasBoth = fitted[index]!.width + fitted[index + 1]!.width >= panes[index]!.min + panes[index + 1]!.min
    const idOf = (at: number) => panes[at]!.id
    const news = pair.filter((at) => next[at]!.isOpen && !fitted[at]!.isOpen).map(idOf)
    // One that closed only because the other one needs its room comes back when there is more.
    const closed = hasBoth ? pair.filter((at) => !next[at]!.isOpen).map(idOf) : []
    const stay = panes.flatMap(({ id }, at) => (next[at]!.isOpen && !news.includes(id) ? [id] : []))
    settle({
      sizes: {
        ...place.sizes,
        ...Object.fromEntries(
          next.flatMap((one, at) => (one.isOpen ? [[idOf(at), Math.round((one.width / room) * 1000) / 10]] : [])),
        ),
      },
      closed: [...new Set([...place.closed.filter((id) => !news.includes(id)), ...closed])],
      last: news.length > 0 ? [...news, ...stay] : place.last,
    })
  }
  const isRight = () => getComputedStyle(root.current!).direction === "rtl"

  return (
    <div
      ref={root}
      data-slot="panes"
      data-stacked={isStacked ? "" : undefined}
      data-ready={isReady && !held ? "" : undefined}
      className={cn("group/panes flex h-full min-h-80 w-full min-w-0 text-sm data-stacked:flex-col", className)}
      {...props}
    >
      {panes.map((pane, index) => {
        const { width: size, isOpen } = now[index]!
        const next = panes[index + 1]
        const isFixed = !isKnown || isStacked || !next || (!now[index]!.isOpen && !now[index + 1]!.isOpen)
        const both = next ? now[index]!.width + now[index + 1]!.width : 1
        return (
          <React.Fragment key={pane.id}>
            <div
              data-slot="panes-pane"
              data-open={isOpen ? "" : undefined}
              style={{ flexGrow: size }}
              className="group/pane relative min-h-0 min-w-0 basis-0 overflow-hidden transition-[flex-grow] duration-0 ease-out group-data-ready/panes:duration-300 motion-reduce:transition-none"
            >
              <div
                ref={(element) => {
                  if (element) contents.current.set(pane.id, element)
                  else contents.current.delete(pane.id)
                }}
                role="group"
                aria-label={pane.name}
                tabIndex={-1}
                inert={!isOpen}
                // While it closes, its text keeps the lines it had, instead of being pressed together.
                style={isStacked || !isKnown ? undefined : { minWidth: isOpen ? Math.min(pane.min, size) : pane.min }}
                className="relative h-full overflow-y-auto opacity-0 transition-[opacity,box-shadow] duration-200 outline-hidden group-data-open/pane:opacity-100 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset motion-reduce:transition-none"
              >
                {pane.content}
              </div>
              <button
                type="button"
                inert={isOpen}
                aria-expanded={isOpen}
                onClick={() => open(pane.id)}
                className="absolute start-0 top-0 flex h-full w-11 cursor-default items-center rounded-xl bg-bed px-4 font-medium text-muted-foreground transition-[background-color,color,opacity] duration-200 outline-hidden select-none [writing-mode:vertical-rl] group-data-open/pane:opacity-0 group-data-stacked/panes:h-11 group-data-stacked/panes:w-full rtl:justify-end rtl:group-data-stacked/panes:justify-start group-data-stacked/panes:[writing-mode:horizontal-tb] hover:bg-bed-hover hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset motion-reduce:transition-none"
              >
                <span className="truncate">{pane.name}</span>
              </button>
            </div>
            {next && (
              <div
                role="separator"
                tabIndex={isFixed ? -1 : 0}
                aria-hidden={isFixed || undefined}
                aria-orientation="vertical"
                aria-label={divider(pane.name, next.name)}
                aria-valuenow={Math.round((size / both) * 100)}
                data-fixed={isFixed ? "" : undefined}
                data-now={pulled === index ? "" : undefined}
                style={{ flexBasis: between }}
                onDoubleClick={() => settle(nothing)}
                onPointerDown={(event) => {
                  if (isFixed) return
                  const way = isRight() ? -1 : 1
                  let goal = fitted
                  pull(event, {
                    isPull: (x) => Math.abs(x) >= 2 || undefined,
                    onPull: (x) => {
                      goal = after(index, x * way)
                      setPulled(index)
                      setHeld(goal)
                    },
                    onEnd: (isMeant) => {
                      setPulled(undefined)
                      setHeld(undefined)
                      if (isMeant) take(index, goal)
                    },
                  })
                }}
                onKeyDown={(event) => {
                  const ahead = isRight() ? -step : step
                  if (event.key === "ArrowRight") take(index, after(index, ahead, true))
                  else if (event.key === "ArrowLeft") take(index, after(index, -ahead, true))
                  else if (event.key === "Enter") settle(nothing)
                  else return
                  event.preventDefault()
                }}
                className="group/line relative z-1 grid shrink-0 cursor-col-resize touch-none place-items-center outline-hidden data-fixed:pointer-events-none pointer-coarse:before:absolute pointer-coarse:before:inset-y-0 pointer-coarse:before:-inset-x-2.5"
              >
                <span className="h-9 w-1 rounded-full bg-foreground/16 transition-[height,background-color,opacity] duration-200 group-hover/line:h-14 group-hover/line:bg-foreground/35 group-focus-visible/line:h-14 group-focus-visible/line:bg-foreground group-data-fixed/line:opacity-0 group-data-now/line:h-20 group-data-now/line:bg-foreground group-data-stacked/panes:h-0 motion-reduce:transition-none" />
              </div>
            )}
          </React.Fragment>
        )
      })}
    </div>
  )
}

export { type Pane, Panes, type PanesProps }
