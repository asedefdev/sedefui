"use client"

import * as React from "react"
import { cn } from "cn"

import { clamp } from "@/registry/sedef/lib/draw"
import { ChevronLeftIcon, ChevronRightIcon } from "@/registry/sedef/lib/icons"
import { smoothText, still } from "@/registry/sedef/lib/motion"
import { useSize } from "@/registry/sedef/lib/use-size"
import { Button } from "@/registry/sedef/ui/button"

interface StripLabels {
  previous: string
  next: string
  /** Which of them are seen, such as "3 to 5 of 10". Where only one has room, from and to are the same. */
  place: (from: string, to: string, all: string) => string
}
interface StripProps {
  /** Names them, such as "Documents of this delivery". It stands above them. */
  label: string
  /** Each child is one of them, and brings its own plate. They all get the same width. */
  children?: React.ReactNode
  /** The least width of one, in pixels. As many as fit stand side by side. */
  min?: number
  /** Such as "en". It decides how the numbers are written. */
  locale: string
  labels: StripLabels
  /** Stands there while there are none, such as "No documents yet". */
  empty?: React.ReactNode
  className?: string
}

/** What lies between two of them, in pixels. It is also the room for the shadow of the outer ones. */
const gap = 12
/** Where only one has room, this much of the next one shows that there is more. */
const peek = 28
/** A wheel that has rested this long begins anew, in milliseconds. */
const rest = 250

/** How far it is from one to the next. */
function stepOf(element: HTMLElement) {
  const [one, two] = element.children as unknown as HTMLElement[]
  return one && two ? Math.abs(two.offsetLeft - one.offsetLeft) : 1
}

/** Several things side by side, of which only some have room. It goes on by wheel, finger, keys or button, settles in place and says which are seen. It never moves by itself. */
function Strip({ label, children, min = 220, locale, labels, empty, className }: StripProps) {
  const [view, { width }] = useSize<HTMLUListElement>()
  const items = React.Children.toArray(children)
  const all = items.length
  const fit = clamp(Math.floor((width + gap) / (min + gap)), 1, Math.max(1, all))
  const isAll = fit >= all
  const last = Math.max(0, all - fit)
  const [first, setFirst] = React.useState(0)
  const now = Math.min(first, last)
  /** Where a button, a key or the wheel has sent it. Until it is there, what passes by on the way does not count. */
  const goal = React.useRef<number>(undefined)
  const stopped = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(stopped.current), [])

  const go = (to: number) => {
    const element = view.current!
    const next = clamp(to, 0, last)
    if (next === now && goal.current === undefined) return
    setFirst(next)
    // Not measured yet. Once it is, the row begins there.
    if (width === 0) return
    // The end of the way before says nothing about this one.
    clearTimeout(stopped.current)
    const way = getComputedStyle(element).direction === "rtl" ? -1 : 1
    const left = Math.min(next * stepOf(element), element.scrollWidth - element.clientWidth)
    // Where it stands already, nothing moves, and nothing would say that it has arrived.
    goal.current = Math.abs(Math.abs(element.scrollLeft) - left) < 2 ? undefined : next
    element.scrollTo({ left: way * left, behavior: still() ? "instant" : "smooth" })
  }
  const look = () => {
    const element = view.current!
    const at = Math.abs(element.scrollLeft)
    const isEnd = at >= element.scrollWidth - element.clientWidth - 2
    const place = isEnd ? last : Math.min(last, Math.round(at / stepOf(element)))
    if (goal.current === undefined) setFirst(place)
    else if (place === goal.current) goal.current = undefined
  }
  /** Nothing moves any more. Two ways that met can leave it a few pixels off, and then it goes the rest. */
  const settle = () => {
    const element = view.current
    if (!element) return
    goal.current = undefined
    look()
    const at = Math.abs(element.scrollLeft)
    const isEnd = at >= element.scrollWidth - element.clientWidth - 2
    const exact = Math.min(last, Math.round(at / stepOf(element))) * stepOf(element)
    if (isEnd || Math.abs(at - exact) < 2) return
    const way = getComputedStyle(element).direction === "rtl" ? -1 : 1
    element.scrollTo({ left: way * exact, behavior: still() ? "instant" : "smooth" })
  }

  const latest = React.useRef(now)
  // Before the next effect reads it, because a key and a new width can come at once.
  React.useLayoutEffect(() => {
    latest.current = now
  })
  React.useLayoutEffect(() => {
    // With another width, the same one still stands at the beginning.
    const element = view.current
    if (!element || width === 0) return
    goal.current = undefined
    const way = getComputedStyle(element).direction === "rtl" ? -1 : 1
    element.scrollTo({ left: way * latest.current * stepOf(element), behavior: "instant" })
  }, [view, width, fit])

  const turn = React.useRef<(by: number) => boolean>(undefined)
  React.useEffect(() => {
    turn.current = (by) => {
      const from = goal.current ?? now
      if (clamp(from + by, 0, last) === from) return false
      go(from + by)
      return true
    }
  })
  React.useEffect(() => {
    const element = view.current!
    // Whoever scrolls the page passes over the strip without meaning it. Only a hand that has moved to it does.
    let [isHere, isOurs, before] = [false, false, 0]
    const onWheel = (event: WheelEvent) => {
      const isNew = event.timeStamp - before > rest
      before = event.timeStamp
      if (isNew) isOurs = isHere && element.contains(event.target as Node)
      if (!element.contains(event.target as Node)) {
        isHere = false
        return
      }
      // Two fingers go sideways by themselves. Only a wheel with notches has no other way.
      const { wheelDeltaY = 0 } = event as WheelEvent & { wheelDeltaY?: number }
      const isNotch = event.deltaMode === 1 || (wheelDeltaY !== 0 && wheelDeltaY % 120 === 0)
      if (event.deltaX !== 0) goal.current = undefined
      if (event.deltaX !== 0 || event.ctrlKey || event.shiftKey || !isNotch) return
      if (!isOurs) isHere = false
      else if (turn.current!(Math.sign(event.deltaY)) || !isNew) event.preventDefault()
      // At the end the page goes on, once the wheel has rested.
      else isOurs = false
    }
    const onMove = (event: PointerEvent) => {
      if (event.movementX || event.movementY) isHere = true
    }
    window.addEventListener("wheel", onWheel, { passive: false, capture: true })
    element.addEventListener("pointermove", onMove)
    return () => {
      window.removeEventListener("wheel", onWheel, { capture: true })
      element.removeEventListener("pointermove", onMove)
    }
  }, [view])

  const number = new Intl.NumberFormat(locale)
  const ends = [
    { name: labels.previous, by: -fit, isOff: now === 0, Icon: ChevronLeftIcon },
    { name: labels.next, by: fit, isOff: now === last, Icon: ChevronRightIcon },
  ]
  return (
    <section data-slot="strip" aria-label={label} className={cn("w-full min-w-0 text-sm", className)}>
      <div className="flex min-h-(--control-height) items-center gap-(--space-item)">
        <h3 className="min-w-0 flex-1 text-base font-medium text-pretty">{label}</h3>
        <div
          data-on={isAll || width === 0 ? undefined : ""}
          inert={isAll || width === 0}
          className="flex shrink-0 items-center opacity-0 transition-opacity duration-200 data-on:opacity-100 motion-reduce:transition-none"
        >
          <span ref={smoothText} role="status" className="me-1 text-muted-foreground tabular-nums">
            {isAll ? "" : labels.place(number.format(now + 1), number.format(now + fit), number.format(all))}
          </span>
          {ends.map(({ name, by, isOff, Icon }) => (
            <Button
              key={name}
              variant="ghost"
              size="icon"
              aria-label={name}
              disabled={isOff}
              // The focus stays on it at the end, so that the way back is one key away.
              focusableWhenDisabled
              onClick={() => go((goal.current ?? now) + by)}
              className="pointer-coarse:size-10"
            >
              <Icon className="rtl:rotate-180" />
            </Button>
          ))}
        </div>
      </div>
      {all === 0 && empty !== undefined && (
        <p className="mt-1 text-pretty text-muted-foreground transition-opacity duration-200 starting:opacity-0 motion-reduce:transition-none">
          {empty}
        </p>
      )}
      <ul
        ref={view}
        hidden={all === 0}
        aria-label={label}
        tabIndex={isAll ? undefined : 0}
        onScroll={() => {
          clearTimeout(stopped.current)
          look()
        }}
        onScrollEnd={() => {
          // A second press on the way also ends the first way. Only when nothing follows has something else stopped it.
          stopped.current = setTimeout(settle, 120)
        }}
        onPointerDown={() => {
          // A finger takes over from whatever was on its way.
          goal.current = undefined
          clearTimeout(stopped.current)
        }}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return
          const isRight = getComputedStyle(event.currentTarget).direction === "rtl"
          const from = goal.current ?? now
          const to = {
            ArrowRight: from + (isRight ? -1 : 1),
            ArrowLeft: from + (isRight ? 1 : -1),
            PageDown: from + fit,
            PageUp: from - fit,
            Home: 0,
            End: last,
          }[event.key]
          if (to === undefined || isAll) return
          event.preventDefault()
          go(to)
        }}
        style={
          {
            gap,
            "--one":
              fit === 1 && !isAll ? `calc(100% - ${peek + gap}px)` : `calc((100% - ${gap * (fit - 1)}px) / ${fit})`,
          } as React.CSSProperties
        }
        className="relative -mx-3 -mb-3 flex snap-x snap-mandatory scroll-px-3 overflow-x-auto overscroll-x-contain rounded-2xl px-3 pt-2 pb-3 transition-shadow duration-200 outline-hidden [scrollbar-width:none] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset motion-reduce:transition-none"
      >
        {items.map((item, index) => (
          <li
            key={React.isValidElement(item) ? item.key : index}
            className="grid min-w-0 shrink-0 basis-(--one) snap-start"
          >
            {item}
          </li>
        ))}
      </ul>
    </section>
  )
}

export { Strip, type StripLabels, type StripProps }
