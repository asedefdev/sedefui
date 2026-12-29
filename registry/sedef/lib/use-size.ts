import * as React from "react"

/** How large an element is inside its padding, for what has to be drawn into it. Zero until it is on the page. */
export function useSize<E extends HTMLElement>() {
  const ref = React.useRef<E>(null)
  const [size, setSize] = React.useState({ width: 0, height: 0 })
  React.useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry!.contentRect
      setSize({ width, height })
    })
    observer.observe(ref.current!)
    return () => observer.disconnect()
  }, [])
  return [ref, size] as const
}
