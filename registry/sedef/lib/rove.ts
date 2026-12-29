import type * as React from "react"

/** 1 for forward and -1 for back, whichever way the page is read. */
export function wayOf(event: React.KeyboardEvent) {
  const isRight = getComputedStyle(event.currentTarget).direction === "rtl"
  return { ArrowRight: isRight ? -1 : 1, ArrowLeft: isRight ? 1 : -1, ArrowUp: 1, ArrowDown: -1 }[event.key] ?? 0
}
/** Arrow keys go to the next one and choose it. Each one carries data-one. */
export function rove(event: React.KeyboardEvent<HTMLElement>) {
  const isRight = getComputedStyle(event.currentTarget).direction === "rtl"
  const by = { ArrowDown: 1, ArrowUp: -1, ArrowRight: isRight ? -1 : 1, ArrowLeft: isRight ? 1 : -1 }[event.key]
  const all = [...event.currentTarget.querySelectorAll<HTMLElement>("[data-one]")]
  const at = all.indexOf(document.activeElement as HTMLElement)
  if (!by || at < 0) return
  event.preventDefault()
  const next = all[at + by]
  next?.focus()
  next?.click()
}
