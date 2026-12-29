import * as React from "react"

/** Keeps the chosen one of a row that scrolls in sight. The page itself does not move for it. Give the row the ref, and say when to look. */
export function useInSight<E extends HTMLElement>(chosen: string, key: unknown) {
  const ref = React.useRef<E>(null)
  React.useEffect(() => {
    const [row, one] = [ref.current, ref.current?.querySelector<HTMLElement>(chosen)]
    if (!row || !one) return
    const [outer, inner] = [row.getBoundingClientRect(), one.getBoundingClientRect()]
    if (inner.left < outer.left) row.scrollLeft += inner.left - outer.left - 24
    else if (inner.right > outer.right) row.scrollLeft += inner.right - outer.right + 24
  }, [chosen, key])
  return ref
}
