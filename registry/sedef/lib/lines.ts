import { sameWords } from "./words"

/** The largest number of pairs that go forward in both texts. */
function forward(pairs: [number, number][]) {
  const ends: number[] = []
  const before: number[] = []
  pairs.forEach(([, b], index) => {
    let [low, high] = [0, ends.length]
    while (low < high) {
      const middle = (low + high) >> 1
      if (pairs[ends[middle]!]![1] < b) low = middle + 1
      else high = middle
    }
    before[index] = low ? ends[low - 1]! : -1
    ends[low] = index
  })
  const kept: [number, number][] = []
  for (let index = ends.at(-1) ?? -1; index >= 0; index = before[index]!) kept.push(pairs[index]!)
  return kept.reverse()
}

/**
 * Pairs of places at which both texts have the same line, in the same order. Lines that each text has only once hold the two together,
 * and what lies between them is compared line by line, so that long texts take no longer than short ones.
 */
export function sameLines(before: string[], after: string[]): [number, number][] {
  const places = new Map<string, { a: number; b: number; many: boolean }>()
  before.forEach((line, a) => {
    const place = places.get(line)
    if (place) place.many = true
    else places.set(line, { a, b: -1, many: false })
  })
  after.forEach((line, b) => {
    const place = places.get(line)
    if (!place) return
    if (place.b >= 0) place.many = true
    place.b = b
  })
  const once = [...places].flatMap(([line, { a, b, many }]) =>
    many || b < 0 || !line.trim() ? [] : [[a, b] as [number, number]],
  )
  const pairs: [number, number][] = []
  let [i, j] = [0, 0]
  for (const [a, b] of [...forward(once), [before.length, after.length] as const]) {
    for (const [x, y] of sameWords(before.slice(i, a), after.slice(j, b))) pairs.push([x + i, y + j])
    if (a < before.length) pairs.push([a, b])
    ;[i, j] = [a + 1, b + 1]
  }
  return pairs
}
