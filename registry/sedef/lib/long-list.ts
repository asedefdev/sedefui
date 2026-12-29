import * as React from "react"

/**
 * Which rows of a long list have to be drawn. All of them are as high as the element that gets probe. Give view to what scrolls,
 * with its onScroll, and put each row at its index times high. Nobody waits for 100,000 rows then.
 */
export function useLongList(count: number, spare = 8) {
  const view = React.useRef<HTMLDivElement>(null)
  const probe = React.useRef<HTMLSpanElement>(null)
  const [{ high, height }, setSize] = React.useState({ high: 32, height: 480 })
  const [start, setStart] = React.useState(0)
  const look = React.useCallback(() => {
    const [box, line] = [view.current, probe.current?.offsetHeight]
    if (!box || !line) return
    setStart(Math.floor(Math.max(0, box.scrollTop) / line))
    setSize((old) =>
      old.high === line && old.height === box.clientHeight ? old : { high: line, height: box.clientHeight },
    )
  }, [])
  React.useLayoutEffect(() => {
    look()
    const size = new ResizeObserver(look)
    size.observe(view.current!)
    size.observe(probe.current!)
    return () => size.disconnect()
  }, [look])
  const seen = Math.ceil(height / high)
  /** The first row in sight. */
  const top = Math.min(start, Math.max(0, count - seen))
  const first = Math.max(0, top - spare)
  /** Brings a row into sight, with a little of what stands around it. */
  const show = (index: number, isMiddle = false) => {
    const box = view.current!
    const line = probe.current!.offsetHeight
    const own = index * line
    if (own < box.scrollTop) box.scrollTop = isMiddle ? own - box.clientHeight / 2 : own - line
    else if (own + 2 * line > box.scrollTop + box.clientHeight)
      box.scrollTop = isMiddle ? own - box.clientHeight / 2 : own + 2 * line - box.clientHeight
    look()
  }
  /** Goes to a distance from the top, and says where it came to stand. */
  const to = (distance: number) => {
    const box = view.current
    if (!box) return 0
    box.scrollTop = distance
    look()
    return box.scrollTop
  }
  return {
    view,
    probe,
    high,
    top,
    first,
    last: Math.min(count, first + seen + 2 * spare + 1),
    seen,
    onScroll: look,
    show,
    to,
  }
}
