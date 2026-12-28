import * as React from "react"

/** Something that a press begins. With a promise, the button waits for it. */
export type Act = () => void | Promise<void>

/**
 * Runs one action at a time, so a double click acts once. Returns whether one is running, and how to start one.
 * It waits for the promise of the action. When that is rejected, the person can try again.
 */
export function useOnce() {
  const [running, setRunning] = React.useState(false)
  // A second click can come before React has drawn the first.
  const busy = React.useRef(false)
  const run = async (act: Act) => {
    if (busy.current) return
    busy.current = true
    setRunning(true)
    try {
      // An action that returns nothing may still be on its way, so it holds the button for a moment.
      await Promise.all([act(), new Promise((resolve) => setTimeout(resolve, 400))])
    } catch (error) {
      console.error(error)
    } finally {
      busy.current = false
      setRunning(false)
    }
  }
  return [running, run] as const
}
