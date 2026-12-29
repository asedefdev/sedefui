import * as React from "react"

/** The strip between two halves of a screen that lie side by side, in pixels of the window. */
export interface Fold {
  left: number
  right: number
}

/** Newer browsers know the halves of a device that folds. Older ones do not, and to them it is one screen. */
function readFold(): Fold | undefined {
  const { viewport } = window as { viewport?: { segments?: readonly DOMRect[] | null } }
  const [first, second, third] = viewport?.segments ?? []
  // Halves that lie one above the other have no strip that runs from top to bottom.
  if (!first || !second || third || second.left < first.right) return undefined
  return { left: first.right, right: second.left }
}

/** Where the screen folds from top to bottom, while it is open. It follows when somebody folds or turns the device. */
export function useFold() {
  const [fold, setFold] = React.useState<Fold>()
  React.useEffect(() => {
    const read = () =>
      setFold((old) => {
        const now = readFold()
        return old?.left === now?.left && old?.right === now?.right ? old : now
      })
    read()
    const halves = matchMedia("(horizontal-viewport-segments: 2)")
    window.addEventListener("resize", read)
    halves.addEventListener("change", read)
    return () => {
      window.removeEventListener("resize", read)
      halves.removeEventListener("change", read)
    }
  }, [])
  return fold
}
