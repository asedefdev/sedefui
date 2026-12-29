import * as React from "react"

let made = 0
/** An id for a line that somebody begins. The app can keep it, or give the line another one when it is saved. */
export const freshId = () => `line-${Date.now().toString(36)}-${(++made).toString(36)}`

/** The id of the empty line that waits at the end of a list. The server cannot know an id that is unlike all others, so the first line gets its own in the browser. With keyOf it stays the same row. */
export function useNextId() {
  const seed = React.useId()
  const [nextId, setNextId] = React.useState(seed)
  const [first, setFirst] = React.useState<string>()
  React.useEffect(() => {
    const id = freshId()
    setFirst(id)
    setNextId(id)
  }, [])
  const moveOn = React.useCallback(() => setNextId(freshId()), [])
  return { nextId, moveOn, keyOf: (id: string) => (id === first ? seed : id) }
}
