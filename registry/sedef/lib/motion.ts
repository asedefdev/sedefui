import { rollDigits } from "./roll"

/** Movement that CSS cannot do alone. Fast enough not to be waited for. */
export const quick = { duration: 200, easing: "cubic-bezier(0.4, 0, 0.2, 1)" }

/** Whether the user asked their system for less motion. */
export const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches

/** A ref. The element grows and shrinks to fit when its content changes, instead of jumping, and new content fades in. */
export function smoothHeight(element: HTMLElement | null) {
  if (!element) return
  const measure = () => parseFloat(getComputedStyle(element).height)
  let height = measure()
  let running: Animation | undefined
  // Runs after the change and before it is painted.
  const content = new MutationObserver((changes) => {
    if (!still()) fadeIn(changes)
    const from = running ? measure() : height
    running?.cancel()
    running = undefined
    height = measure()
    if (!(Math.abs(from - height) >= 1) || still()) return
    const animation = element.animate({ height: [`${from}px`, `${height}px`] }, quick)
    animation.onfinish = () => {
      if (running === animation) running = undefined
    }
    running = animation
  })
  // Other reasons to change size, such as a narrower window, are not animated but remembered.
  const size = new ResizeObserver(() => {
    if (!running) height = measure()
  })
  content.observe(element, { childList: true, subtree: true, characterData: true })
  size.observe(element)
  return () => {
    content.disconnect()
    size.disconnect()
  }
}

/** What was only moved is not new. */
function fadeIn(changes: MutationRecord[]) {
  const removed = new Set(changes.flatMap((change) => [...change.removedNodes]))
  for (const node of changes.flatMap((change) => [...change.addedNodes])) {
    if (node instanceof HTMLElement && node.isConnected && !removed.has(node) && !node.closest(".rolling"))
      node.animate({ opacity: [0, 1] }, quick)
  }
}

/** A ref. When children come, go or change order, the others slide to their new place. */
export function smoothOrder(element: HTMLElement | null) {
  if (!element) return
  const measure = () => new Map(([...element.children] as HTMLElement[]).map((child) => [child, child.offsetTop]))
  let places = measure()
  const order = new MutationObserver(() => {
    const before = places
    places = measure()
    if (still()) return
    for (const [child, top] of places) {
      const old = before.get(child)
      if (old !== undefined && old !== top) child.animate({ translate: [`0 ${old - top}px`, "0 0"] }, quick)
    }
  })
  const size = new ResizeObserver(() => {
    places = measure()
  })
  order.observe(element, { childList: true })
  size.observe(element)
  return () => {
    order.disconnect()
    size.disconnect()
  }
}

/** A ref. When children change order, they fade in at their new place, just like new ones. What stays where it was does not move or fade. */
export function fadeOrder(element: HTMLElement | null) {
  if (!element) return
  const measure = () => new Map([...element.children].map((child, place) => [child, place]))
  let places = measure()
  const order = new MutationObserver(() => {
    const before = places
    places = measure()
    if (still()) return
    for (const [child, place] of places) {
      const old = before.get(child)
      if (old !== undefined && old !== place) child.animate({ opacity: [0, 1] }, quick)
    }
  })
  order.observe(element, { childList: true })
  return () => order.disconnect()
}

/** A ref for a list. It grows and shrinks with its items, and the items slide to their new place. */
export function smoothList(element: HTMLElement | null) {
  const stop = [smoothHeight(element), smoothOrder(element)]
  return () => {
    for (const end of stop) end?.()
  }
}

/** A ref. Digits roll to their new value. New words fade in, but never while a digit rolls: a number that moves is not hidden. */
export function smoothText(element: HTMLElement | null) {
  if (!element) return
  const digits = rollDigits(element)
  let fade: Animation | undefined
  const text = new MutationObserver((changes) => {
    const isNew = digits.follow(changes, still())
    if (digits.isRolling()) fade?.cancel()
    else if (isNew && !still()) fade = element.animate({ opacity: [0, 1] }, quick)
  })
  text.observe(element, { childList: true, subtree: true, characterData: true, characterDataOldValue: true })
  return () => {
    text.disconnect()
    digits.stop()
  }
}

const glide = "cubic-bezier(0.2, 0.8, 0.2, 1)"

/** Lets the light of the shell pass once over an element with the class nacre, or over the one that lies right in it. What has that class cuts off everything beyond its edge, also the room for a finger. */
export function passLight(element: HTMLElement) {
  const light = element.matches(".nacre") ? element : (element.querySelector<HTMLElement>(":scope > .nacre") ?? element)
  if (!still())
    light.animate({ translate: ["-101%", "101%"] }, { duration: 750, easing: glide, pseudoElement: "::after" })
}

/** A ref for a plate with the classes nacre and glide. Light passes over it when it starts to move. */
export function lightOnMove(plate: HTMLElement | null) {
  if (!plate) return
  let last = 0
  const start = (event: TransitionEvent) => {
    // Both edges start together, and the light passes once for them.
    if (
      event.target !== plate ||
      event.pseudoElement ||
      !/^(?:inset|left|right|top|bottom)/.test(event.propertyName) ||
      event.timeStamp - last < 50
    )
      return
    last = event.timeStamp
    passLight(plate)
  }
  plate.addEventListener("transitionrun", start)
  return () => plate.removeEventListener("transitionrun", start)
}

/** Where a plate lies in its list. Sideways it lies between two edges, so that it shrinks together with the list. */
type Place = { left: number; right: number; top: number; height: number }

/**
 * A ref for a plate among rows or places of any size. It lies under the one that matches data-under, in the nearest positioned element,
 * and moves there with its front edge first. Without a match it fades away. With data-all it lies under all matches as one.
 * With the class nacre, light passes when a person chooses.
 */
export function smoothPlate(plate: HTMLElement | null) {
  const list = plate?.parentElement
  if (!plate || !list) return
  const lit = plate.classList.contains("nacre")
  let rows: HTMLElement[] = []
  let running: Animation | undefined
  const measure = (): Place => {
    const [left, top] = [Math.min(...rows.map((row) => row.offsetLeft)), Math.min(...rows.map((row) => row.offsetTop))]
    return {
      left,
      top,
      right: list.clientWidth - Math.max(...rows.map((row) => row.offsetLeft + row.offsetWidth)),
      height: Math.max(...rows.map((row) => row.offsetTop + row.offsetHeight)) - top,
    }
  }
  // Counted from where the line begins, so that it stays right when the page turns to a language that is read the other way.
  const write = ({ left, right, top, height }: Place) => {
    const [start, end] = getComputedStyle(list).direction === "rtl" ? [right, left] : [left, right]
    return { insetInlineStart: `${start}px`, insetInlineEnd: `${end}px`, top: `${top}px`, height: `${height}px` }
  }
  const rest = () => {
    if (rows.length > 0) Object.assign(plate.style, write(measure()))
  }
  const follow = () => {
    const found = [...list.querySelectorAll<HTMLElement>(plate.dataset.under!)]
    const next = plate.dataset.all === undefined ? found.slice(0, 1) : found
    const before = rows
    rows = next
    plate.toggleAttribute("data-on", next.length > 0)
    if (next.length === 0) return
    const from = before.length > 0 && {
      left: plate.offsetLeft,
      right: list.clientWidth - plate.offsetLeft - plate.offsetWidth,
      top: plate.offsetTop,
      height: plate.offsetHeight,
    }
    running?.cancel()
    running = undefined
    rest()
    const to = measure()
    const isSame = next.length === before.length && next.every((row, index) => row === before[index])
    if (
      !from ||
      isSame ||
      still() ||
      (Object.keys(to) as (keyof Place)[]).every((side) => Math.abs(from[side] - to[side]) < 1)
    )
      return
    // Early on its front edge has reached the new place, and its back edge is still leaving the old one.
    const edge = (start: number, goal: number, isFront: boolean) => (isFront ? goal : start + (goal - start) * 0.3)
    const [end, goal] = [from.top + from.height, to.top + to.height]
    const top = edge(from.top, to.top, to.top < from.top)
    const early = {
      left: edge(from.left, to.left, to.left < from.left),
      right: edge(from.right, to.right, to.right < from.right),
      top,
      height: edge(end, goal, goal > end) - top,
    }
    const animation = plate.animate([write(from), { ...write(early), offset: 0.35 }, write(to)], {
      duration: lit ? 320 : 180,
      easing: glide,
    })
    animation.onfinish = () => {
      if (running === animation) running = undefined
    }
    running = animation
    if (lit) passLight(plate)
  }
  follow()
  const choice = new MutationObserver(follow)
  choice.observe(list, {
    subtree: true,
    childList: true,
    attributeFilter: ["data-checked", "data-highlighted", "data-reached", "aria-current"],
  })
  const size = new ResizeObserver(rest)
  size.observe(list)
  return () => {
    choice.disconnect()
    size.disconnect()
  }
}

/**
 * A ref for a plate among rows that grow while it is under them. It lies under every row that matches data-under, as one, in the nearest
 * positioned element, and moves there with its front edge first. It works only while something moves. Without such a row it fades away.
 */
export function followPlate(plate: HTMLElement | null) {
  const list = plate?.parentElement
  if (!plate || !list) return
  let place: { top: number; bottom: number } | undefined
  let frame = 0
  let last = 0
  const step = (now: number) => {
    const rows = [...list.querySelectorAll<HTMLElement>(plate.dataset.under!)]
    const isOn = rows.length > 0
    plate.toggleAttribute("data-on", isOn)
    frame = 0
    if (!isOn) return
    const [top, bottom] = [
      Math.min(...rows.map((row) => row.offsetTop)),
      Math.max(...rows.map((row) => row.offsetTop + row.offsetHeight)),
    ]
    if (!place || still()) place = { top, bottom }
    // The same speed on every screen, however often it draws. A frame can have begun before the change, and nothing goes back for it.
    const passed = Math.max(0, Math.min(now - last, 34)) / 16.7
    const near = (from: number, to: number, share: number) =>
      Math.abs(to - from) < 0.3 ? to : from + (to - from) * (1 - (1 - share) ** passed)
    const [isUp, isDown] = [top < place.top, bottom > place.bottom]
    place = { top: near(place.top, top, isUp ? 0.34 : 0.17), bottom: near(place.bottom, bottom, isDown ? 0.34 : 0.17) }
    plate.style.top = `${place.top}px`
    plate.style.height = `${place.bottom - place.top}px`
    last = now
    if (place.top !== top || place.bottom !== bottom) frame = requestAnimationFrame(step)
  }
  const go = () => {
    if (frame) return
    last = performance.now()
    frame = requestAnimationFrame(step)
  }
  step(performance.now())
  const choice = new MutationObserver(go)
  choice.observe(list, { subtree: true, childList: true, attributeFilter: ["data-now", "data-open"] })
  const size = new ResizeObserver(go)
  size.observe(list)
  return () => {
    cancelAnimationFrame(frame)
    choice.disconnect()
    size.disconnect()
  }
}
