import * as React from "react"

/** An example can play what the server of an app would do. It waits until somebody sees it. */
export function useSeen<E extends HTMLElement>() {
  const ref = React.useRef<E>(null)
  const [isSeen, setSeen] = React.useState(false)
  React.useEffect(() => {
    const look = new IntersectionObserver(([one]) => one!.isIntersecting && setSeen(true), { rootMargin: "-20% 0px" })
    look.observe(ref.current!)
    return () => look.disconnect()
  }, [])
  return [ref, isSeen] as const
}
/** Calls again and again while it is on. */
export function useTick(isOn: boolean, every: number, tick: () => void) {
  const latest = React.useRef(tick)
  React.useLayoutEffect(() => {
    latest.current = tick
  })
  React.useEffect(() => {
    if (!isOn) return
    const timer = setInterval(() => latest.current(), every)
    return () => clearInterval(timer)
  }, [isOn, every])
}
