/** Something that a sum is made of. */
export interface PartItem {
  id: string
  name: string
  /** Its amount. Leave it out when it has parts of its own: then it is what they add up to. */
  value?: number
  parts?: PartItem[]
}
/** A part with its sum, and the largest of its own parts first. */
export interface PartNode {
  id: string
  name: string
  sum: number
  parts: PartNode[]
}
/** Stands in a path for the piece that holds all the small ones. */
export const partsRest = "\u2026"

/** Adds up from below, so that a part is always as large as what is in it. A part of a whole cannot be less than nothing. */
export function readParts(items: PartItem[]): PartNode[] {
  return items
    .map(({ id, name, value = 0, parts }) => {
      const own = readParts(parts ?? [])
      return { id, name, parts: own, sum: own.length ? own.reduce((all, one) => all + one.sum, 0) : Math.max(0, value) }
    })
    .sort((a, b) => b.sum - a.sum)
}

/** A part and the room it has, in pixels. */
export interface PartPiece extends PartNode {
  at: number
  size: number
}
/**
 * Gives every part as much of the room as it has of the sum. What would be narrower than its name goes into one piece at the end, and
 * nothing is left out. A single small one keeps its own name, and is drawn a little too large for it.
 */
export function layParts(nodes: PartNode[], room: number, least: number, gap: number): PartPiece[] {
  if (!nodes.length || room <= 0) return []
  const total = nodes.reduce((all, one) => all + one.sum, 0)
  const most = Math.max(2, Math.floor((room + gap) / (least + gap)))
  let own = nodes.filter(({ sum }) => (total ? (sum / total) * room : 0) >= least).length
  // Where all are small, the first ones still get a piece, or it would only say how many there are.
  if (own < 2) own = most - 1
  own = Math.min(own, most - 1)
  const small = nodes.slice(own)
  const list =
    small.length > 1
      ? [
          ...nodes.slice(0, own),
          { id: partsRest, name: "", sum: small.reduce((all, one) => all + one.sum, 0), parts: small },
        ]
      : nodes
  const free = room - gap * (list.length - 1)
  const lowest = Math.min(least, free / list.length)
  // As much for one as fits when nothing is smaller than its name.
  let [scale, over] = [0, free / (total || 1)]
  for (let step = 0; step < 32; step++) {
    const middle = (scale + over) / 2
    if (list.reduce((all, { sum }) => all + Math.max(lowest, sum * middle), 0) <= free) scale = middle
    else over = middle
  }
  const sizes = list.map(({ sum }) => Math.max(lowest, sum * scale))
  // Without any amount they share the room.
  const left = (free - sizes.reduce((all, one) => all + one, 0)) / list.length
  let at = 0
  return list.map((node, index) => {
    const piece = { ...node, at, size: sizes[index]! + left }
    at += piece.size + gap
    return piece
  })
}
/** Whether something is in it, but not in one of its parts. */
export const holds = (node: PartNode, id: string) => node.parts.some((one) => one.id === id)
