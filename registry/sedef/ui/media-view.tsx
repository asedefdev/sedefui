"use client"

import * as React from "react"
import { cn } from "cn"

import { MinusIcon, PlusIcon, RotateCcwIcon } from "@/registry/sedef/lib/icons"
import { smoothText } from "@/registry/sedef/lib/motion"
import { Plate, plateCorner, pressRow } from "@/registry/sedef/lib/plate"
import { rove } from "@/registry/sedef/lib/rove"
import { useSize } from "@/registry/sedef/lib/use-size"
import { Button } from "@/registry/sedef/ui/button"

/** A page or a picture. */
interface MediaPage {
  id: string
  name: string
  /** Its own size. Everything on it is placed in this measure. */
  width: number
  height: number
  /** Fills that size, such as an <img> or a canvas. Leave it out while it is still loading. */
  view?: React.ReactNode
  /** Something lighter for the small picture of it, when view is heavy. */
  thumbnail?: React.ReactNode
}
/** Something that was read, and where it stands. */
interface MediaPlace {
  id: string
  name: string
  value: string
  /** The id of its page. */
  page: string
  /** Its box on the page, in the measure of the page. */
  x: number
  y: number
  width: number
  height: number
}

interface MediaViewLabels {
  /** Tells what the keys do, for screen readers, such as "Plus and minus zoom, the arrow keys move, R turns". */
  keys: string
  smaller: string
  larger: string
  /** The button with the percentage goes back to the whole page. Such as "See the whole page". */
  whole: string
  turn: string
  /** Names the small pictures. */
  pages: string
  /** Names the list of what was read. */
  places: string
}

type MediaViewProps = {
  /** Names it, such as "Papers of RE 20931". */
  label: string
  pages: MediaPage[]
  /** What was read from the pages. A press goes to where it stands. */
  places?: MediaPlace[]
  /** The id of the place that is looked at. Without it, the component keeps it. */
  place?: string | null
  onPlaceChange?: (place: string | null) => void
  labels: MediaViewLabels
  /** Such as "en". It writes the percentage. */
  locale: string
  /** The stage is as high as "--media-height". */
  className?: string
}

interface Look {
  x: number
  y: number
  zoom: number
  turn: number
}
const whole: Look = { x: 0, y: 0, zoom: 1, turn: 0 }
const [most, air] = [6, 32]
const within = (value: number, reach: number) => Math.max(-reach, Math.min(reach, value))

/** The small picture of a page. It is drawn once somebody has scrolled to it, because a scan can have hundreds. */
function Thumbnail({ page }: { page: MediaPage }) {
  const ref = React.useRef<HTMLSpanElement>(null)
  const [isSeen, setIsSeen] = React.useState(false)
  React.useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => entry!.isIntersecting && setIsSeen(true), {
      rootMargin: "200px",
    })
    watch.observe(ref.current!)
    return () => watch.disconnect()
  }, [])
  return (
    <span ref={ref} aria-hidden="true" dir="ltr" className="relative block h-16 w-12 shrink-0 overflow-hidden">
      <span
        style={{ width: page.width, height: page.height, scale: Math.min(48 / page.width, 64 / page.height) }}
        className="absolute top-1/2 left-1/2 -translate-1/2 overflow-hidden rounded-[24px] bg-foreground/8"
      >
        {isSeen && (page.thumbnail ?? page.view)}
      </span>
    </span>
  )
}

/** Scans and pictures, looked at closely. What was read from them stands beside, and a press goes to the place it was read from. */
function MediaView({
  label,
  pages,
  places = [],
  place: given,
  onPlaceChange,
  labels,
  locale,
  className,
}: MediaViewProps) {
  const id = React.useId()
  const [stage, size] = useSize<HTMLDivElement>()
  const [own, setOwn] = React.useState<string | null>(null)
  const place = places.find((one) => one.id === (given === undefined ? own : given))
  const [opened, setOpened] = React.useState(pages[0]?.id)
  // Whoever leaves a place stays on its page.
  if (place && place.page !== opened) setOpened(place.page)
  const page = pages.find((one) => one.id === (place?.page ?? opened)) ?? pages[0]
  // The page before fades out under it.
  const [trail, setTrail] = React.useState<{ now?: string; before?: string }>({ now: page?.id })
  if (trail.now !== page?.id) setTrail({ now: page?.id, before: trail.now })
  const [isPulled, setIsPulled] = React.useState(false)
  const pointers = React.useRef(new Map<number, { x: number; y: number }>())

  /** How much smaller a page is when all of it can be seen. */
  const fitOf = (page: MediaPage, turn = 0) => {
    const [wide, high] = turn % 180 !== 0 ? [page.height, page.width] : [page.width, page.height]
    return size.width ? Math.min((size.width - air) / wide, (size.height - air) / high) : 0.5
  }
  /** The page never leaves the stage. */
  const hold = (next: Look): Look => {
    if (!page) return next
    const isTurned = next.turn % 180 !== 0
    const scale = fitOf(page, next.turn) * next.zoom
    const reach = (length: number, room: number) => Math.max(0, (length * scale - room + air) / 2)
    return {
      ...next,
      x: within(next.x, reach(isTurned ? page.height : page.width, size.width)),
      y: within(next.y, reach(isTurned ? page.width : page.height, size.height)),
    }
  }
  const lookAt = (one: MediaPlace): Look => {
    const fit = fitOf(page!)
    const zoom = Math.min(
      2.6,
      Math.max(1.4, Math.min((size.width * 0.62) / (one.width * fit), (size.height * 0.4) / (one.height * fit))),
    )
    return {
      turn: 0,
      zoom,
      x: (page!.width / 2 - one.x - one.width / 2) * fit * zoom,
      y: (page!.height / 2 - one.y - one.height / 2) * fit * zoom,
    }
  }
  // Until somebody moves it, it looks at the place, or at all of the page, also when the stage gets another size.
  const key = `${page?.id}\n${place?.id ?? ""}`
  const start = place && size.width ? lookAt(place) : whole
  const [moved, setMoved] = React.useState<{ key: string; look: Look }>()
  const { x, y, zoom, turn } = moved?.key === key ? moved.look : start
  const look = (change: (old: Look) => Look) =>
    setMoved((old) => ({ key, look: hold(change(old?.key === key ? old.look : start)) }))

  /** What lies under the point stays there. A point is measured from the middle of the stage. */
  const zoomBy = (by: number, at = { x: 0, y: 0 }) =>
    look((old) => {
      const next = Math.min(most, Math.max(1, old.zoom * by))
      const real = next / old.zoom
      if (next === 1) return { ...old, x: 0, y: 0, zoom: 1 }
      return { ...old, zoom: next, x: at.x - (at.x - old.x) * real, y: at.y - (at.y - old.y) * real }
    })
  /** What is looked at stays in the middle while the page turns. */
  const turnLeft = () =>
    page &&
    look((old) => {
      const by = fitOf(page, old.turn - 90) / fitOf(page, old.turn)
      return { ...old, turn: old.turn - 90, x: old.y * by, y: -old.x * by }
    })
  const pointOf = ({ clientX, clientY }: { clientX: number; clientY: number }) => {
    const box = stage.current!.getBoundingClientRect()
    return { x: clientX - box.left - box.width / 2, y: clientY - box.top - box.height / 2 }
  }
  const latest = React.useRef({ zoomBy, pointOf })
  React.useLayoutEffect(() => {
    latest.current = { zoomBy, pointOf }
  })
  React.useEffect(() => {
    const element = stage.current!
    // Only a pinch or Ctrl zooms, so the page around it can still be scrolled.
    const wheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return
      event.preventDefault()
      latest.current.zoomBy(Math.exp(-event.deltaY / 180), latest.current.pointOf(event))
    }
    element.addEventListener("wheel", wheel, { passive: false })
    return () => element.removeEventListener("wheel", wheel)
  }, [stage])

  const choose = (next: string | null) => {
    setOwn(next)
    onPlaceChange?.(next)
    setMoved(undefined)
  }
  const open = (next: string) => {
    setOpened(next)
    if (place) choose(null)
    setMoved(undefined)
  }
  /** Where a key leads among the pages. With a single one, the key is left to the page around it. */
  const pageOf = (key: string) => {
    if (!page || pages.length < 2) return
    const at = pages.indexOf(page)
    const next = { Home: 0, End: pages.length - 1, PageUp: at - 1, PageDown: at + 1 }[key]
    return next === undefined ? undefined : pages[Math.max(0, Math.min(pages.length - 1, next))]
  }
  // The small picture of the page that was gone to comes into sight, and nothing else scrolls.
  const list = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const [box, tab] = [list.current, list.current?.querySelector<HTMLElement>("[data-checked]")]
    if (!box || !tab) return
    const [top, end] = [tab.offsetTop, tab.offsetTop + tab.offsetHeight]
    if (top < box.scrollTop || end > box.scrollTop + box.clientHeight)
      box.scrollTo({ top: top - (box.clientHeight - tab.offsetHeight) / 2 })
  }, [page?.id])

  const lift = (event: React.PointerEvent) => {
    pointers.current.delete(event.pointerId)
    setIsPulled(false)
  }
  const isBeside = pages.length > 1 || places.length > 0
  return (
    <div
      data-slot="media-view"
      className={cn(
        "grid w-full min-w-0 gap-(--space-stack) text-sm [--media-height:27rem]",
        isBeside && "lg:grid-cols-[minmax(0,1fr)_17rem]",
        className,
      )}
    >
      <div className="relative min-w-0">
        <div
          ref={stage}
          id={`${id}-stage`}
          role="group"
          tabIndex={0}
          aria-label={page ? `${label}, ${page.name}` : label}
          aria-describedby={`${id}-keys`}
          dir="ltr"
          onDoubleClick={(event) => zoomBy(zoom > 1.05 ? 0 : 2.5, pointOf(event))}
          onPointerDown={(event) => {
            if (event.button !== 0) return
            pointers.current.set(event.pointerId, pointOf(event))
            event.currentTarget.setPointerCapture(event.pointerId)
          }}
          onPointerMove={(event) => {
            const old = pointers.current.get(event.pointerId)
            if (!old) return
            const now = pointOf(event)
            const other = [...pointers.current].find(([one]) => one !== event.pointerId)?.[1]
            pointers.current.set(event.pointerId, now)
            setIsPulled(true)
            if (!other) return look((last) => ({ ...last, x: last.x + now.x - old.x, y: last.y + now.y - old.y }))
            const far = (one: { x: number; y: number }) => Math.hypot(one.x - other.x, one.y - other.y)
            zoomBy(far(now) / Math.max(1, far(old)), { x: (now.x + other.x) / 2, y: (now.y + other.y) / 2 })
          }}
          onPointerUp={lift}
          onPointerCancel={lift}
          onKeyDown={(event) => {
            const keys = {
              "+": () => zoomBy(1.4),
              "=": () => zoomBy(1.4),
              "-": () => zoomBy(1 / 1.4),
              "0": () => zoomBy(0),
              r: turnLeft,
              ArrowLeft: () => look((old) => ({ ...old, x: old.x + 60 })),
              ArrowRight: () => look((old) => ({ ...old, x: old.x - 60 })),
              ArrowUp: () => look((old) => ({ ...old, y: old.y + 60 })),
              ArrowDown: () => look((old) => ({ ...old, y: old.y - 60 })),
            }[event.key]
            const next = pageOf(event.key)
            const act = next ? () => next !== page && open(next.id) : keys
            if (!act || event.metaKey || event.ctrlKey || event.altKey) return
            event.preventDefault()
            act()
          }}
          className={cn(
            "relative h-(--media-height) overflow-hidden rounded-2xl bg-bed outline-hidden transition-shadow duration-200 select-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
            zoom > 1 ? "touch-none" : "touch-pan-y",
            isPulled ? "cursor-grabbing" : "cursor-grab",
          )}
        >
          {pages
            .filter((one) => one === page || one.id === trail.before)
            .map((one) => {
              const isOpen = one === page
              return (
                <div
                  key={one.id}
                  inert={!isOpen}
                  data-busy={one.view === undefined ? "" : undefined}
                  style={{
                    width: one.width,
                    height: one.height,
                    transform: isOpen
                      ? `translate(-50%,-50%) translate(${x}px,${y}px) scale(${fitOf(one, turn) * zoom}) rotate(${turn}deg)`
                      : `translate(-50%,-50%) scale(${fitOf(one) * 0.96})`,
                  }}
                  className={cn(
                    "nacre-wait absolute top-1/2 left-1/2 overflow-hidden rounded-[6px] bg-foreground/8 shadow-raised transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none starting:opacity-0",
                    // What is pulled is at the pointer.
                    isPulled && "transition-none",
                    !isOpen && "pointer-events-none opacity-0",
                  )}
                >
                  {one.view}
                  {/* All but the place steps back. */}
                  {places
                    .filter((other) => other.page === one.id)
                    .map((other) => (
                      <span
                        key={other.id}
                        aria-hidden="true"
                        style={{
                          left: other.x - 6,
                          top: other.y - 6,
                          width: other.width + 12,
                          height: other.height + 12,
                        }}
                        className={cn(
                          "absolute rounded-[8px] shadow-[0_0_0_9999px_color-mix(in_srgb,var(--plate)_72%,transparent)] transition-opacity duration-300 motion-reduce:transition-none",
                          other !== place && "opacity-0",
                        )}
                      />
                    ))}
                </div>
              )
            })}
        </div>
        <p id={`${id}-keys`} className="sr-only">
          {labels.keys}
        </p>
        <div className="floating absolute end-2 bottom-2 flex max-w-[calc(100%-1rem)] flex-wrap items-center justify-end rounded-[1.75rem] p-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={labels.smaller}
            disabled={zoom <= 1}
            onClick={() => zoomBy(1 / 1.4)}
          >
            <MinusIcon />
          </Button>
          <button
            type="button"
            onClick={() => choose(null)}
            className="h-(--control-height-sm) w-12 cursor-default rounded-full text-center text-xs font-medium transition-colors duration-200 outline-hidden hover:bg-foreground/6 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
          >
            <span ref={smoothText} className="tabular-nums">
              {new Intl.NumberFormat(locale, { style: "percent" }).format(zoom)}
            </span>
            <span className="sr-only">{`, ${labels.whole}`}</span>
          </button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={labels.larger}
            disabled={zoom >= most}
            onClick={() => zoomBy(1.4)}
          >
            <PlusIcon />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label={labels.turn} onClick={turnLeft}>
            <RotateCcwIcon />
          </Button>
        </div>
      </div>
      {isBeside && (
        <div className="flex min-w-0 flex-col gap-(--space-stack)">
          {pages.length > 1 && (
            <div
              ref={list}
              role="tablist"
              aria-label={labels.pages}
              onKeyDown={(event) => {
                rove(event)
                const next = event.key === "Home" || event.key === "End" ? pageOf(event.key) : undefined
                if (!next) return
                event.preventDefault()
                open(next.id)
                event.currentTarget.querySelectorAll<HTMLElement>("[data-one]")[pages.indexOf(next)]?.focus()
              }}
              className="relative isolate grid max-h-60 grid-cols-3 overflow-y-auto overscroll-contain rounded-2xl bg-bed p-(--plate-inset)"
            >
              <Plate under="[data-checked]" />
              {pages.map((one) => (
                <button
                  key={one.id}
                  type="button"
                  role="tab"
                  data-one=""
                  aria-selected={one === page}
                  aria-controls={`${id}-stage`}
                  tabIndex={one === page ? 0 : -1}
                  data-checked={one === page ? "" : undefined}
                  onClick={() => open(one.id)}
                  className={cn(
                    "flex min-w-0 flex-col items-center gap-1.5 px-1 pt-2.5 pb-2 text-xs text-muted-foreground transition-colors duration-200 data-checked:text-foreground motion-reduce:transition-none",
                    pressRow,
                    plateCorner,
                  )}
                >
                  <Thumbnail page={one} />
                  <span className="max-w-full truncate">{one.name}</span>
                </button>
              ))}
            </div>
          )}
          {places.length > 0 && (
            <div
              role="group"
              aria-label={labels.places}
              className="relative isolate rounded-2xl bg-bed p-(--plate-inset)"
            >
              <Plate under="[data-checked]" />
              {places.map((one) => (
                <button
                  key={one.id}
                  type="button"
                  aria-pressed={one === place}
                  data-checked={one === place ? "" : undefined}
                  onClick={() => choose(one === place ? null : one.id)}
                  className={cn(
                    "flex min-h-(--row-height) w-full min-w-0 items-center justify-between gap-3 px-3 text-start",
                    pressRow,
                    plateCorner,
                  )}
                >
                  <span className="max-w-1/2 shrink-0 text-muted-foreground">{one.name}</span>
                  <bdi className="min-w-0 py-1 text-end font-medium wrap-break-word">
                    <span ref={smoothText} className="tabular-nums">
                      {one.value}
                    </span>
                  </bdi>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export { type MediaPage, type MediaPlace, MediaView, type MediaViewLabels, type MediaViewProps }
