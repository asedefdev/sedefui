/** One of several that share a row. */
export interface PaneSize {
  id: string
  /** With less than this, in pixels, it cannot be used and closes. */
  min: number
  /** How much of the row it has, as a share of all sizes. */
  size: number
}
/** What somebody has set, and what is remembered of it. */
export interface PanePlace {
  sizes: Record<string, number>
  /** What somebody has closed. What has only no room is not here, and comes back once there is some. */
  closed: string[]
  /** What was opened last, the newest first. It stays open the longest. */
  last: string[]
}

const sum = (all: number[]) => all.reduce((total, one) => total + one, 0)
const sizeOf = (pane: PaneSize, place: PanePlace) => place.sizes[pane.id] ?? pane.size

/**
 * How wide each one is, in pixels, in a room of this many. Those without enough room close, the smallest first, and then they are as wide as a strip.
 * One always stays open.
 */
export function fitPanes(
  room: number,
  panes: readonly PaneSize[],
  place: PanePlace,
  strip: number,
  isSingle = false,
): { width: number; isOpen: boolean }[] {
  const rank = (pane: PaneSize) => {
    const at = place.last.indexOf(pane.id)
    return at < 0 ? place.last.length + 1 / (1 + sizeOf(pane, place)) : at
  }
  const wanted = panes.filter(({ id }) => !place.closed.includes(id))
  const open = (wanted.length > 0 ? wanted : [...panes]).sort((a, b) => rank(a) - rank(b))
  if (wanted.length === 0) open.length = Math.min(1, open.length)
  const needs = () => sum(open.map(({ min }) => min)) + strip * (panes.length - open.length)
  while (open.length > 1 && (isSingle || needs() > room)) open.pop()

  // Each one gets its share. Those that would get too little get what they need, and the others share the rest.
  const widths = new Map<string, number>()
  let left = Math.max(0, room - strip * (panes.length - open.length))
  let free = open
  while (free.length > 0) {
    const all = sum(free.map((pane) => sizeOf(pane, place))) || 1
    const small = free.length > 1 ? free.filter((pane) => (sizeOf(pane, place) / all) * left < pane.min) : []
    for (const pane of small) widths.set(pane.id, pane.min)
    if (small.length === 0 || small.length === free.length)
      for (const pane of free) widths.set(pane.id, (sizeOf(pane, place) / all) * left)
    if (small.length === 0 || small.length === free.length) break
    left -= sum(small.map(({ min }) => min))
    free = free.filter((pane) => !small.includes(pane))
  }
  return panes.map(({ id }) => ({ width: widths.get(id) ?? strip, isOpen: widths.has(id) }))
}

/** What is on both sides of a line. */
interface Side {
  width: number
  min: number
  isOpen: boolean
}
/**
 * Where a line stands after it was pulled by so many pixels: the width of both sides, and which of them is open. A side that is pulled to less than half of what
 * it needs closes. isStep is for the keyboard, which closes a side with one more step.
 */
export function pullLine(before: Side, after: Side, by: number, strip: number, isStep = false) {
  const all = before.width + after.width
  const at = before.width + by
  const hasBoth = all >= before.min + after.min
  const closesBefore = () => ({ widths: [strip, all - strip] as const, isOpen: [false, true] as const })
  const closesAfter = () => ({ widths: [all - strip, strip] as const, isOpen: [true, false] as const })
  if (!hasBoth) {
    // Only one of them fits, so the line goes from one end to the other.
    if (isStep) return by > 0 ? closesAfter() : closesBefore()
    return at < all / 2 ? closesBefore() : closesAfter()
  }
  if (isStep) {
    if (by < 0 && (!before.isOpen || before.width <= before.min + 0.5)) return closesBefore()
    if (by > 0 && (!after.isOpen || after.width <= after.min + 0.5)) return closesAfter()
  } else {
    if (at < before.min / 2) return closesBefore()
    if (all - at < after.min / 2) return closesAfter()
  }
  const first = Math.min(all - after.min, Math.max(before.min, at))
  return { widths: [first, all - first] as const, isOpen: [true, true] as const }
}
