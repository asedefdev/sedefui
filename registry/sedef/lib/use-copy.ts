"use client"

import * as React from "react"

/** How the last copy went. "refused" means that the browser did not allow it. */
export type CopyState = "idle" | "copied" | "refused"

/** Whatever is copied while this runs is the given text. Returns what ends it. */
function copyInstead(text: string, onCopy?: () => void) {
  const put = (event: ClipboardEvent) => {
    event.clipboardData?.setData("text/plain", text)
    event.preventDefault()
    event.stopImmediatePropagation()
    onCopy?.()
  }
  document.addEventListener("copy", put, true)
  return () => document.removeEventListener("copy", put, true)
}
/** The old way still works where the new one is not allowed, such as on a page without https. */
function copyTheOldWay(text: string) {
  let isDone = false
  const end = copyInstead(text, () => {
    isDone = true
  })
  try {
    document.execCommand("copy")
  } catch {
    // Not allowed either.
  }
  end()
  return isDone
}

/**
 * Copies a text and says for a moment how it went. When the browser refuses, mark is marked on the page,
 * and the copy key of the keyboard then takes the same text, even if something else is shown.
 */
export function useCopy(mark?: React.RefObject<HTMLElement | null>) {
  const [state, setState] = React.useState<CopyState>("idle")
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const waiting = React.useRef<() => void>(undefined)
  React.useEffect(
    () => () => {
      clearTimeout(timer.current)
      waiting.current?.()
    },
    [],
  )
  const say = (next: CopyState, time: number) => {
    clearTimeout(timer.current)
    setState(next)
    timer.current = setTimeout(() => {
      waiting.current?.()
      setState("idle")
    }, time)
  }
  const copy = async (text: string) => {
    waiting.current?.()
    let isDone = true
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      isDone = copyTheOldWay(text)
    }
    say(isDone ? "copied" : "refused", isDone ? 1600 : 8000)
    if (!isDone && mark?.current) {
      getSelection()?.selectAllChildren(mark.current)
      waiting.current = copyInstead(text, () => {
        waiting.current?.()
        say("copied", 1600)
      })
    }
    return isDone
  }
  return [state, copy] as const
}
