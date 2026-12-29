import * as React from "react"

import { quick, still } from "@/registry/sedef/lib/motion"

interface Options {
  /** What can change places, in order. */
  ids: string[]
  axis: "x" | "y"
  /** Everything that is drawn for one of them. The first element tells its place, the others go along, such as the cells of a column. */
  parts: (id: string) => HTMLElement[]
  /** id takes the place of target. */
  onMove: (id: string, target: string) => void
  /** While it is dragged, whose place it would take now. Nothing when it would go back. Use it to say what comes of it before the drop. */
  onOver?: (id: string, target: string | undefined) => void
  /** Changes when they get other places for another reason. They slide there too. null while their places are not final. */
  layout?: string | null
}

/** How far the pointer goes before a press becomes a drag. */
const slack = 4
/** How close to the edge of a scrolled list a drag scrolls it. */
const edge = 36

const scrolls = (element: HTMLElement, axis: "x" | "y") =>
  /auto|scroll/.test(getComputedStyle(element)[axis === "x" ? "overflowX" : "overflowY"]) &&
  (axis === "x" ? element.scrollWidth > element.clientWidth : element.scrollHeight > element.clientHeight)

/**
 * Drag and drop within one row or one list. What is dragged follows the pointer, the others make room, and Escape puts everything back.
 * Call start on pointer down. The dragged elements carry data-dragging. Offer the keyboard another way.
 */
export function useReorder({ ids, axis, parts, onMove, onOver, layout = "" }: Options) {
  const latest = React.useRef({ ids, parts, onMove, onOver })
  const places = React.useRef(new Map<string, number>())
  /** Where the drop left them, while the new order is on its way. */
  const dropped = React.useRef<{ id: string; from: Map<string, number> }>(undefined)
  const running = React.useRef<Animation[]>([])
  const stop = React.useRef<() => void>(undefined)
  const order = ids.join("\n")

  const place = (element: HTMLElement) => (axis === "x" ? element.offsetLeft : element.offsetTop)
  const move = (element: HTMLElement, by: number | undefined) => {
    element.style.translate = by === undefined ? "" : axis === "x" ? `${by}px 0` : `0 ${by}px`
  }
  /** How far it is drawn from its place, because it is still on its way. */
  const shift = (element: HTMLElement) => {
    const [x = "0", y = "0"] = getComputedStyle(element).translate.split(" ")
    return parseFloat(axis === "x" ? x : y) || 0
  }
  const halt = () => {
    for (const animation of running.current) animation.cancel()
    running.current = []
  }
  /** top stays above the others until it has arrived. */
  const slide = (from: Map<string, number>, top?: string) => {
    halt()
    if (still()) return
    // What was dragged goes back, too, if it is no longer one of those that can move.
    for (const id of new Set([...latest.current.ids, ...(top === undefined ? [] : [top])])) {
      const elements = latest.current.parts(id)
      const old = from.get(id)
      const by = elements[0] && old !== undefined ? old - place(elements[0]) : 0
      if (Math.abs(by) < 0.5) continue
      for (const element of elements) {
        running.current.push(
          element.animate(
            { translate: [axis === "x" ? `${by}px 0` : `0 ${by}px`, "0 0"], ...(id === top && { zIndex: ["1", "1"] }) },
            quick,
          ),
        )
      }
    }
  }
  const look = (isMoving: boolean) => {
    places.current = new Map(
      latest.current.ids.flatMap((id) => {
        const [first] = latest.current.parts(id)
        return first ? [[id, place(first) + (isMoving ? shift(first) : 0)] as const] : []
      }),
    )
  }
  const remember = () => look(true)

  React.useLayoutEffect(() => {
    latest.current = { ids, parts, onMove, onOver }
  })
  React.useLayoutEffect(() => {
    if (layout === null) return
    stop.current?.()
    slide(dropped.current?.from ?? places.current, dropped.current?.id)
    dropped.current = undefined
    look(false)
  }, [order, layout]) // eslint-disable-line react-hooks/exhaustive-deps
  React.useEffect(() => () => stop.current?.(), [])

  const start = (event: React.PointerEvent<HTMLElement>, id: string) => {
    if (event.button !== 0 || event.ctrlKey || stop.current) return
    const { target, pointerId } = event
    const at = (one: { clientX: number; clientY: number }) => (axis === "x" ? one.clientX : one.clientY)
    const first = at(event)
    let pointer = first
    let drag: { update: () => void; finish: (cancelled: boolean) => void } | undefined
    const listeners = new AbortController()

    const begin = () => {
      const boxes = latest.current.ids
        .flatMap((one) => {
          const elements = latest.current.parts(one)
          return elements[0]
            ? [
                {
                  id: one,
                  elements,
                  start: place(elements[0]),
                  size: axis === "x" ? elements[0].offsetWidth : elements[0].offsetHeight,
                },
              ]
            : []
        })
        .sort((a, b) => a.start - b.start)
      const from = boxes.findIndex((box) => box.id === id)
      const own = boxes[from]
      if (!own) return
      const last = boxes.at(-1)!
      const step = own.size + (boxes[1] ? boxes[1].start - boxes[0]!.start - boxes[0]!.size : 0)
      let box = own.elements[0]!.parentElement
      while (box && !scrolls(box, axis)) box = box.parentElement
      const scroller = box
      const scrolled = () => (scroller ? (axis === "x" ? scroller.scrollLeft : scroller.scrollTop) : 0)
      const scrollStart = scrolled()
      const timing = `${quick.duration}ms ${quick.easing}`
      const ease = still() ? "none" : `translate ${timing}`
      // The place under the pointer is never eased, or it would trail behind. Only the looks are.
      const exact = still() ? "none" : `background-color ${timing}, box-shadow ${timing}, color ${timing}`
      let to = from
      let frame = 0

      // Some may still be on their way from the last drop. They go on from where they are.
      const shifts = boxes.map(({ elements }) => shift(elements[0]!))
      halt()
      boxes.forEach(({ elements }, index) => {
        for (const element of elements) {
          element.style.transition = elements === own.elements ? exact : "none"
          move(element, shifts[index]!)
        }
      })
      void own.elements[0]!.offsetWidth
      for (const { elements } of boxes)
        if (elements !== own.elements) for (const element of elements) element.style.transition = ease
      const lead = shifts[from]!
      for (const element of own.elements) element.dataset.dragging = ""
      const holder = target instanceof HTMLElement ? target : own.elements[0]!
      holder.setPointerCapture(pointerId)
      holder.style.cursor = "grabbing"

      const update = () => {
        const by = Math.min(
          Math.max(lead + pointer - first + scrolled() - scrollStart, boxes[0]!.start - own.start),
          last.start + last.size - own.start - own.size,
        )
        const [start, end] = [own.start + by, own.start + by + own.size]
        const was = to
        const middle = (one: { start: number; size: number }) => one.start + one.size / 2
        to = from
        while (to < boxes.length - 1 && to >= from && end > middle(boxes[to + 1]!)) to++
        while (to > 0 && to <= from && start < middle(boxes[to - 1]!)) to--
        if (to !== was) latest.current.onOver?.(id, to === from ? undefined : boxes[to]!.id)
        boxes.forEach((one, index) => {
          const away = index > from && index <= to ? -step : index < from && index >= to ? step : 0
          for (const element of one.elements) move(element, one === own ? by : away)
        })
      }
      const roll = () => {
        if (scroller) {
          const { left, right, top, bottom } = scroller.getBoundingClientRect()
          const [low, high] = axis === "x" ? [left, right] : [top, bottom]
          const speed = pointer < low + edge ? pointer - low - edge : pointer > high - edge ? pointer - high + edge : 0
          if (speed !== 0) {
            scroller.scrollBy(axis === "x" ? { left: speed / 3 } : { top: speed / 3 })
            update()
          }
        }
        frame = requestAnimationFrame(roll)
      }
      frame = requestAnimationFrame(roll)

      const finish = (cancelled: boolean) => {
        cancelAnimationFrame(frame)
        holder.style.cursor = ""
        const goal = boxes[cancelled ? from : to]!
        if (to !== from) latest.current.onOver?.(id, undefined)
        const ended = { id, from: new Map(boxes.map((one) => [one.id, one.start + shift(one.elements[0]!)])) }
        for (const { elements } of boxes)
          for (const element of elements) {
            element.style.transition = exact
            move(element, undefined)
            delete element.dataset.dragging
          }
        // Without this, the transitions of the element itself would take the way back, too.
        void own.elements[0]!.offsetWidth
        for (const { elements } of boxes) for (const element of elements) element.style.transition = ""
        // The release is also a click on what lies under the pointer. It is not meant.
        const swallow = (click: MouseEvent) => {
          click.stopPropagation()
          click.preventDefault()
        }
        window.addEventListener("click", swallow, { capture: true, once: true })
        setTimeout(() => window.removeEventListener("click", swallow, { capture: true }))
        if (goal === own) return slide(ended.from, id)
        dropped.current = ended
        latest.current.onMove(id, goal.id)
        // The app did not take the new order.
        requestAnimationFrame(() => {
          if (dropped.current !== ended) return
          dropped.current = undefined
          slide(ended.from, id)
        })
      }
      drag = { update, finish }
    }

    const end = (cancelled: boolean) => {
      listeners.abort()
      stop.current = undefined
      drag?.finish(cancelled)
    }
    stop.current = () => end(true)
    const { signal } = listeners
    window.addEventListener(
      "pointermove",
      (next) => {
        if (next.pointerId !== pointerId) return
        pointer = at(next)
        if (!drag && Math.abs(pointer - first) >= slack) begin()
        drag?.update()
      },
      { signal },
    )
    window.addEventListener(
      "pointerup",
      (next) => {
        if (next.pointerId === pointerId) end(false)
      },
      { signal },
    )
    window.addEventListener(
      "pointercancel",
      (next) => {
        if (next.pointerId === pointerId) end(true)
      },
      { signal },
    )
    window.addEventListener(
      "keydown",
      (key) => {
        if (key.key !== "Escape" || !drag) return
        // It ends the drag, and does not also close what the list stands in.
        key.stopImmediatePropagation()
        key.preventDefault()
        end(true)
      },
      { signal, capture: true },
    )
  }

  return {
    start,
    /** Call it before the app changes the order in another way, so that everything slides from where it is now. */
    remember,
    /** Ends a drag and puts everything back, for example when what is dragged can no longer move. */
    cancel: () => stop.current?.(),
  }
}
