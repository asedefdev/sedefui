"use client"

import * as React from "react"

/**
 * The time it is now, in milliseconds, and again whenever a step of it is over. Nothing on a server, whose clock is not the one of the reader.
 * Without a step it stands still.
 */
export function useNow(step: number | undefined) {
  const subscribe = React.useCallback(
    (tell: () => void) => {
      if (!step) return () => {}
      let timer: ReturnType<typeof setTimeout>
      const wait = () => {
        timer = setTimeout(
          () => {
            tell()
            wait()
          },
          step - (Date.now() % step),
        )
      }
      wait()
      return () => clearTimeout(timer)
    },
    [step],
  )
  return React.useSyncExternalStore(
    subscribe,
    () => (step ? Math.floor(Date.now() / step) * step : undefined),
    () => undefined,
  )
}
