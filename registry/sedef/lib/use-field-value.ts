"use client"

import * as React from "react"

/**
 * The value of a control. The app may own it, or leave it to the control. A reset of the form brings back the first value.
 * root is anything inside the form.
 */
export function useFieldValue<T>(
  root: React.RefObject<HTMLElement | null>,
  value: T | undefined,
  defaultValue: T | undefined,
  onValueChange: ((value: T) => void) | undefined,
) {
  const [own, setOwn] = React.useState(defaultValue)
  const [seen, setSeen] = React.useState(value)
  // An owner clears the control by passing undefined, so what was there before must not come back then.
  if (value !== seen) {
    setSeen(value)
    setOwn(value)
  }
  const first = React.useRef(defaultValue)
  React.useEffect(() => {
    const reset = (event: Event) => {
      if (
        !event.defaultPrevented &&
        event.target instanceof Element &&
        root.current &&
        event.target === root.current.closest("form")
      )
        setOwn(first.current)
    }
    document.addEventListener("reset", reset)
    return () => document.removeEventListener("reset", reset)
  }, [root])
  const change = (next: T) => {
    setOwn(next)
    onValueChange?.(next)
  }
  return [value ?? own, change] as const
}
