"use client"

import * as React from "react"
import { cn } from "cn"

import { clamp } from "@/registry/sedef/lib/draw"
import { ChevronLeftIcon } from "@/registry/sedef/lib/icons"
import { usePull } from "@/registry/sedef/lib/pull"
import { useFold } from "@/registry/sedef/lib/use-fold"
import { Button } from "@/registry/sedef/ui/button"

interface SplitViewLabels {
  /** Names the line between the two for screen readers, such as "Width of the list". */
  divider: string
  /** Goes back to the list where only one of them has room, such as "All cases". Leave it out when the page has a way back of its own, such as a PageHeaderBack. */
  back?: string
}
interface SplitViewProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** What is chosen from, such as an ItemList. It scrolls by itself. */
  list: React.ReactNode
  /** What is chosen. It scrolls by itself. */
  children: React.ReactNode
  /** Whether what is chosen is shown where only one of the two has room. Set it when somebody chooses. */
  open: boolean
  onOpenChange: (open: boolean) => void
  /** How much of the width the list has at first, in percent. */
  defaultSize?: number
  /** Called when somebody has pulled the line to another place, for an app that remembers it. */
  onSizeChange?: (size: number) => void
  /** The least width of each side, in pixels. */
  min?: number
  /** Below this width, in pixels, only one of them is shown. */
  narrow?: number
  labels: SplitViewLabels
}

/** Where the view stands in the window, and which way it is read. */
interface Place {
  left: number
  width: number
  isRtl: boolean
}

/** While the line is pulled, both sides follow the hand. */
const still = "transition-none motion-reduce:transition-none"

/** A list and what is chosen in it, side by side. Where there is no room for both, one is shown at a time, with a way back. */
function SplitView({
  className,
  style,
  list,
  children,
  open,
  onOpenChange,
  defaultSize = 38,
  onSizeChange,
  min = 260,
  narrow = 600,
  labels,
  ...props
}: SplitViewProps) {
  const root = React.useRef<HTMLDivElement>(null)
  const back = React.useRef<HTMLButtonElement>(null)
  const detail = React.useRef<HTMLDivElement>(null)
  /** What had the focus in the list, for the way back. */
  const chosen = React.useRef<HTMLElement>(undefined)
  const [place, setPlace] = React.useState<Place>({ left: 0, width: 0, isRtl: false })
  const [size, setSize] = React.useState(defaultSize)
  const [isPulled, setPulled] = React.useState(false)
  /** Before it is measured, the server and the first picture on the screen go by the styles alone. */
  const [isFirst, setFirst] = React.useState(true)
  React.useEffect(() => {
    // One picture later, or the first place would glide in.
    const frame = requestAnimationFrame(() => setFirst(false))
    return () => cancelAnimationFrame(frame)
  }, [])
  const pull = usePull()
  const fold = useFold()
  React.useLayoutEffect(() => {
    const element = root.current!
    const read = () => {
      const { left } = element.getBoundingClientRect()
      // The width before any scaling, so a dialog that grows while it opens does not make it narrow.
      const width = element.offsetWidth
      const isRtl = getComputedStyle(element).direction === "rtl"
      setPlace((old) =>
        old.left === left && old.width === width && old.isRtl === isRtl ? old : { left, width, isRtl },
      )
    }
    read()
    const observer = new ResizeObserver(read)
    observer.observe(element)
    window.addEventListener("resize", read)
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", read)
    }
  }, [fold])

  const { left, width, isRtl } = place
  // The two sides end at the fold when it runs through the view and leaves both of them some room.
  const before = fold && (isRtl ? left + width - fold.right : fold.left - left)
  const after = fold && (isRtl ? fold.left - left : left + width - fold.right)
  const least = Math.min(min, 180)
  const strip = fold && before! >= least && after! >= least ? fold.right - fold.left : undefined
  const isNarrow = strip === undefined && width > 0 && width < narrow
  const low = width > 0 ? Math.min(50, (min / width) * 100) : 20
  const now = strip === undefined ? clamp(size, low, 100 - low) : (before! / width) * 100

  const settle = (next: number) => {
    setSize(next)
    onSizeChange?.(Math.round(next * 10) / 10)
  }
  const was = React.useRef(open)
  React.useEffect(() => {
    if (was.current === open) return
    was.current = open
    if (!isNarrow) return
    // The side that goes takes the focus with it, so it is handed over.
    if (open) (back.current ?? detail.current)?.focus({ preventScroll: true })
    else chosen.current?.focus({ preventScroll: true })
  }, [open, isNarrow])

  return (
    <div
      ref={root}
      data-slot="split-view"
      data-narrow={isNarrow ? "" : undefined}
      data-open={open ? "" : undefined}
      data-fold={strip === undefined ? undefined : ""}
      data-first={width ? undefined : ""}
      style={
        {
          "--list": `${now}%`,
          "--strip": `${strip ?? 0}px`,
          // Its whole width where only one has room, and nothing where both have.
          "--alone": `clamp(0px, (${narrow}px - 100cqw) * 9999, 100cqw)`,
          ...style,
        } as React.CSSProperties
      }
      className={cn(
        "group/split relative h-full min-h-80 min-w-0 overflow-hidden text-sm [container-type:inline-size]",
        className,
      )}
      {...props}
    >
      <div
        data-slot="split-view-list"
        inert={isNarrow && open}
        onFocus={(event) => {
          chosen.current = event.target
        }}
        className={cn(
          "absolute inset-y-0 start-0 w-(--list) min-w-0 overflow-y-auto pe-2.5 group-data-narrow/split:w-full group-data-narrow/split:pe-0",
          "transition-[width,translate,opacity] duration-300 ease-out motion-reduce:transition-none group-data-narrow/split:group-data-open/split:-translate-x-1/3 group-data-narrow/split:group-data-open/split:opacity-0 rtl:group-data-narrow/split:group-data-open/split:translate-x-1/3",
          "group-data-first/split:w-[max(var(--list),var(--alone))] group-data-first/split:pe-[max(0px,0.625rem-var(--alone))] group-data-first/split:group-data-open/split:start-[calc(var(--alone)*-1)]",
          (isPulled || isFirst) && still,
        )}
      >
        {list}
      </div>
      {strip === undefined && (
        <div
          role="separator"
          tabIndex={isNarrow ? -1 : 0}
          aria-hidden={isNarrow || undefined}
          aria-orientation="vertical"
          aria-label={labels.divider}
          aria-valuemin={Math.round(low)}
          aria-valuemax={Math.round(100 - low)}
          aria-valuenow={Math.round(now)}
          data-now={isPulled ? "" : undefined}
          onDoubleClick={() => settle(defaultSize)}
          onPointerDown={(event) => {
            const goal = (x: number) => clamp(now + ((isRtl ? -x : x) / width) * 100, low, 100 - low)
            let next = now
            pull(event, {
              isPull: (x) => Math.abs(x) >= 2 || undefined,
              onPull: (x) => {
                next = goal(x)
                setPulled(true)
                setSize(next)
              },
              onEnd: (isMeant) => {
                setPulled(false)
                if (isMeant) settle(next)
                else setSize(now)
              },
            })
          }}
          onKeyDown={(event) => {
            const step = isRtl ? -3 : 3
            const next = {
              ArrowLeft: now - step,
              ArrowRight: now + step,
              Home: low,
              End: 100 - low,
              Enter: defaultSize,
            }[event.key]
            if (next === undefined) return
            event.preventDefault()
            settle(clamp(next, low, 100 - low))
          }}
          className={cn(
            "group/line absolute inset-y-0 start-(--list) z-1 grid w-5 -translate-x-1/2 cursor-col-resize touch-none place-items-center outline-hidden transition-[inset-inline-start,opacity] duration-300 ease-out motion-reduce:transition-none group-data-narrow/split:pointer-events-none group-data-narrow/split:opacity-0 rtl:translate-x-1/2",
            // Out of sight where there is only one.
            "group-data-first/split:start-[max(var(--list),var(--alone)*2)]",
            (isPulled || isFirst) && still,
          )}
        >
          <span className="h-9 w-1 rounded-full bg-foreground/16 transition-[height,background-color] duration-200 group-hover/line:h-14 group-hover/line:bg-foreground/35 group-focus-visible/line:h-14 group-focus-visible/line:bg-foreground group-data-now/line:h-20 group-data-now/line:bg-foreground motion-reduce:transition-none" />
        </div>
      )}
      <div
        ref={detail}
        data-slot="split-view-detail"
        // Takes the focus where there is no button to go back.
        tabIndex={-1}
        inert={isNarrow && !open}
        className={cn(
          "absolute inset-y-0 end-0 flex w-[calc(100%-var(--list)-var(--strip))] min-w-0 flex-col ps-4 outline-hidden group-data-fold/split:ps-2.5 group-data-narrow/split:w-full group-data-narrow/split:ps-0",
          "transition-[width,translate,opacity] duration-300 ease-out motion-reduce:transition-none group-data-narrow/split:not-group-data-open/split:translate-x-full group-data-narrow/split:not-group-data-open/split:opacity-0 rtl:group-data-narrow/split:not-group-data-open/split:-translate-x-full",
          "group-data-first/split:w-[max(100%-var(--list),var(--alone))] group-data-first/split:ps-[max(0px,1rem-var(--alone))] group-data-first/split:not-group-data-open/split:end-[calc(var(--alone)*-1)]",
          (isPulled || isFirst) && still,
        )}
      >
        {labels.back && (
          <div
            inert={!isNarrow}
            className={cn(
              "grid shrink-0 grid-rows-[0fr] transition-[grid-template-rows] duration-300 ease-out group-data-first/split:grid-rows-[1fr] group-data-narrow/split:grid-rows-[1fr] motion-reduce:transition-none",
              isFirst && still,
            )}
          >
            <div className="flex min-h-0 overflow-hidden">
              <Button
                ref={back}
                variant="ghost"
                className="mb-2 group-data-first/split:-mt-[max(0px,var(--control-height)+0.5rem-var(--alone))]"
                onClick={() => onOpenChange(false)}
              >
                <ChevronLeftIcon className="rtl:rotate-180" /> {labels.back}
              </Button>
            </div>
          </div>
        )}
        <div className="relative min-h-0 flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>
  )
}

export { SplitView, type SplitViewLabels, type SplitViewProps }
