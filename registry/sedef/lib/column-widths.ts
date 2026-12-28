import * as React from "react"

type Widths = Record<string, number>

const headsOf = (table: HTMLTableElement) => [...table.querySelectorAll<HTMLElement>("th[data-column]")]
const widthsOf = (heads: HTMLElement[]) =>
  Object.fromEntries(heads.map((head) => [head.dataset.column!, head.getBoundingClientRect().width]))

/** How wide each column would be with nothing cut off and no room to spare. In whole pixels, where a hair above one, which the browser adds or not from one time to the next, does not count. */
function measure(table: HTMLTableElement): Widths {
  const heads = headsOf(table)
  const box = table.parentElement!
  const { scrollLeft } = box
  const styles = heads.map((head) => head.style.width)
  const { tableLayout, width, minWidth } = table.style
  Object.assign(table.style, { tableLayout: "auto", width: "max-content", minWidth: "0" })
  for (const head of heads) head.style.width = ""
  const widths = widthsOf(heads)
  Object.assign(table.style, { tableLayout, width, minWidth })
  heads.forEach((head, index) => {
    head.style.width = styles[index]!
  })
  box.scrollLeft = scrollLeft
  return Object.fromEntries(Object.entries(widths).map(([id, value]) => [id, Math.ceil(value - 0.05)]))
}

interface Options {
  root: React.RefObject<HTMLElement | null>
  /** The shown columns. */
  ids: string[]
  /** How long the longest value of a column is, among all records at hand. Only a longer one leads to a new look. */
  lengths: Record<string, number>
  /** Whether there are records to measure. */
  isReady: boolean
  /** Changes with everything that is drawn in the cells. */
  content: unknown[]
}

/**
 * Gives every column a width that stays. A browser fits columns to the rows it sees, so they would jump with every sort and every page.
 * While isSampling, the table must also draw the longest values of all its records. That is over before anything is painted.
 */
export function useColumnWidths({ root, ids, lengths, isReady, content }: Options) {
  const [widths, setWidths] = React.useState<Widths>({})
  const [isSampling, setSampling] = React.useState(false)
  const [round, setRound] = React.useState(0)
  const known = React.useRef<Record<string, number>>({})
  const find = () => root.current?.querySelector<HTMLTableElement>("table")

  React.useLayoutEffect(() => {
    const table = find()
    if (!table) return
    if (!isReady) {
      // Only the heads and placeholders so far. The first records start over.
      if (ids.some((id) => widths[id] === undefined)) setWidths(measure(table))
    } else if (isSampling) {
      const natural = measure(table)
      const isFirst = Object.keys(known.current).length === 0
      setWidths((old) =>
        isFirst
          ? natural
          : Object.fromEntries(
              Object.entries({ ...old, ...natural }).map(([id, width]) => [id, Math.max(width, old[id] ?? 0)]),
            ),
      )
      for (const id of ids) known.current[id] = Math.max(lengths[id] ?? 0, known.current[id] ?? 0)
      setSampling(false)
    } else if (ids.some((id) => known.current[id] === undefined || lengths[id]! > known.current[id]!)) {
      setSampling(true)
    } else {
      // Values from a server are not known in advance. A column only grows when it would have to cut one off.
      const now = widthsOf(headsOf(table))
      const grown = Object.entries(measure(table)).filter(([id, width]) => width > now[id]! + 0.5)
      if (grown.length > 0) setWidths((old) => ({ ...old, ...Object.fromEntries(grown) }))
    }
  }, [ids.join("\n"), isReady, isSampling, round, ...content]) // eslint-disable-line react-hooks/exhaustive-deps

  // Another density or another font needs other widths. This runs right after the first look, so that a glide cannot end in between and leave a look taken on the way.
  React.useLayoutEffect(() => {
    const head = root.current?.querySelector("thead tr")
    if (!head) return
    let height = head.getBoundingClientRect().height
    let timer: ReturnType<typeof setTimeout> | undefined
    let isGone = false
    // The sizes glide to another density. Only at the end of that are the widths right.
    const gliding = () =>
      document.getAnimations().filter((one) => one instanceof CSSTransition && one.transitionProperty.startsWith("--"))
    const restart = async () => {
      await Promise.allSettled(gliding().map((one) => one.finished))
      if (isGone) return
      known.current = {}
      setWidths({})
      setRound((count) => count + 1)
    }
    const observer = new ResizeObserver(() => {
      const next = head.getBoundingClientRect().height
      if (Math.abs(next - height) < 0.5) return
      height = next
      clearTimeout(timer)
      timer = setTimeout(() => void restart(), 60)
    })
    observer.observe(head)
    if (document.fonts.status === "loading") void document.fonts.ready.then(restart)
    // The first look was taken on the way, and what is left may change the height too little to notice.
    if (gliding().length > 0) void restart()
    return () => {
      isGone = true
      clearTimeout(timer)
      observer.disconnect()
    }
  }, [root])

  const isFixed = !isSampling && ids.every((id) => widths[id] !== undefined)
  const sum = ids.reduce((total, id) => total + (widths[id] ?? 0), 0)
  return {
    isSampling,
    /** For the table. rest is the width of everything that is not one of these columns. */
    tableStyle: (rest: string): React.CSSProperties | undefined =>
      isFixed ? { tableLayout: "fixed", minWidth: `calc(${sum}px + ${rest})` } : undefined,
    /** For the head of a column. Columns share the room that is left over, by their width. The browser divides, since a rounded share would put a column a hair beside its pixel, where it is drawn on either side. The table must stand in a size container. */
    headStyle: (id: string, rest: string): React.CSSProperties | undefined =>
      isFixed ? { width: `max(${widths[id]}px, (100cqi - ${rest}) * ${widths[id]} / ${sum})` } : undefined,
    /** Changes when a column gets another width. null while they are being measured. */
    key: isFixed ? ids.map((id) => widths[id]).join() : null,
  }
}
