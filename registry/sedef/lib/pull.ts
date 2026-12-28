import * as React from "react"

import { still } from "@/registry/sedef/lib/motion"

interface Pull {
  /** How far the pointer went from where it was pressed. */
  onPull: (x: number, y: number, pointer: PointerEvent) => void
  /** isMeant is false when the pull was cancelled, by Escape or by the browser. */
  onEnd: (isMeant: boolean) => void
  /** Whether a press has become a pull. false gives it up, for example because somebody scrolls. */
  isPull?: (x: number, y: number) => boolean | undefined
}

/** A press that becomes a pull. Call what it returns on pointer down. Offer the keyboard another way. */
export function usePull() {
  const stop = React.useRef<() => void>(undefined)
  React.useEffect(() => () => stop.current?.(), [])
  return (
    event: React.PointerEvent<HTMLElement>,
    { onPull, onEnd, isPull = (x, y) => Math.hypot(x, y) >= 5 || undefined }: Pull,
  ) => {
    if (event.button !== 0 || event.ctrlKey) return
    stop.current?.()
    const [element, { pointerId, clientX, clientY }, listeners] = [event.currentTarget, event, new AbortController()]
    const { signal } = listeners
    let isOn = false
    stop.current = () => listeners.abort()
    const end = (isMeant: boolean) => {
      listeners.abort()
      if (!isOn) return
      // The release is also a click on what lies under the pointer. It is not meant.
      const swallow = (click: MouseEvent) => {
        click.stopPropagation()
        click.preventDefault()
      }
      window.addEventListener("click", swallow, { capture: true, once: true })
      setTimeout(() => window.removeEventListener("click", swallow, { capture: true }))
      onEnd(isMeant)
    }
    window.addEventListener(
      "pointermove",
      (pointer) => {
        if (pointer.pointerId !== pointerId) return
        const [x, y] = [pointer.clientX - clientX, pointer.clientY - clientY]
        if (!isOn) {
          const answer = isPull(x, y)
          if (answer === false) return listeners.abort()
          if (!answer) return
          isOn = true
          element.setPointerCapture(pointerId)
        }
        onPull(x, y, pointer)
      },
      { signal },
    )
    window.addEventListener(
      "pointerup",
      (up) => {
        if (up.pointerId === pointerId) end(true)
      },
      { signal },
    )
    window.addEventListener(
      "pointercancel",
      (off) => {
        if (off.pointerId === pointerId) end(false)
      },
      { signal },
    )
    window.addEventListener(
      "keydown",
      (key) => {
        if (key.key !== "Escape" || !isOn) return
        // It ends the pull, and does not also close what this stands in.
        key.preventDefault()
        key.stopImmediatePropagation()
        end(false)
      },
      { signal, capture: true },
    )
  }
}

const flying = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>("[data-fly]")]

/** When key changes, whatever carries data-fly goes to its new place from where it was seen last. It may change its parent on the way. */
export function useFlights(root: React.RefObject<HTMLElement | null>, key: string) {
  const last = React.useRef(key)
  const before = React.useRef<Map<string, DOMRect>>(undefined)
  // Read while the old places can still be seen.
  if (last.current !== key && !before.current && root.current)
    before.current = new Map(flying(root.current).map((one) => [one.dataset.fly!, one.getBoundingClientRect()]))
  React.useLayoutEffect(() => {
    const from = before.current
    before.current = undefined
    last.current = key
    if (!from || still()) return
    for (const one of flying(root.current!)) {
      const [old, now] = [from.get(one.dataset.fly!), one.getBoundingClientRect()]
      if (!old) {
        one.animate({ opacity: [0, 1] }, 250)
        continue
      }
      const [x, y] = [old.left - now.left, old.top - now.top]
      if (Math.hypot(x, y) > 0.5)
        one.animate(
          { translate: [`${x}px ${y}px`, "0 0"] },
          { duration: 320, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
        )
    }
  }, [key, root])
}
