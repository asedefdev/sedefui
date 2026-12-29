import * as React from "react"

import { still } from "./motion"

/** Goes from the numbers shown now to new ones, so that whatever is drawn from them moves. */
export function useGlide(goal: number[], time = 360) {
  const [now, setNow] = React.useState(goal)
  const shown = React.useRef(goal)
  const key = goal.map((one) => Math.round(one * 1000) / 1000).join()
  React.useLayoutEffect(() => {
    const [from, goal] = [shown.current, key ? key.split(",").map(Number) : []]
    const put = (next: number[]) => {
      shown.current = next
      setNow(next)
    }
    if (time === 0 || from.length !== goal.length || still()) return put(goal)
    let frame = 0
    const start = performance.now()
    const step = (at: number) => {
      const passed = Math.min(1, Math.max(0, (at - start) / time))
      const share = 1 - (1 - passed) ** 3
      put(goal.map((one, index) => from[index]! + (one - from[index]!) * share))
      if (passed < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [key, time])
  return now.length === goal.length ? now : goal
}

/** A place in a drawing, in pixels. */
export type Point = [x: number, y: number]
/** A line that bends gently and never above or below its points. */
export function line(points: Point[]) {
  if (!points.length) return ""
  const slope = points.map((point, index) => {
    const [before, after] = [points[index - 1], points[index + 1]]
    if (!before || !after) return 0
    const [a, b] = [(point[1] - before[1]) / (point[0] - before[0]), (after[1] - point[1]) / (after[0] - point[0])]
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b)
  })
  const at = (value: number) => value.toFixed(2)
  return points
    .map(([x, y], index) => {
      if (!index) return `M${at(x)} ${at(y)}`
      const [px, py] = points[index - 1]!
      const third = (x - px) / 3
      return `C${at(px + third)} ${at(py + slope[index - 1]! * third)} ${at(x - third)} ${at(y - slope[index]! * third)} ${at(x)} ${at(y)}`
    })
    .join("")
}
/** What lies between a line above and one below. */
export const between = (above: Point[], below: Point[]) =>
  above.length ? `${line(above)}L${line([...below].reverse()).slice(1)}Z` : ""

/** How far along an element a point is, from 0 to 1, in the direction it is read. */
export function along(element: Element, x: number) {
  const { left, right, width } = element.getBoundingClientRect()
  return (getComputedStyle(element).direction === "rtl" ? right - x : x - left) / width
}
/** The nearest number that is not outside. */
export const clamp = (value: number, from: number, to: number) => Math.min(to, Math.max(from, value))
