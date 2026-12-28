import { still } from "./motion"

/** Pairs of places at which both hold the same word, in the same order, and as many as there are. */
export function sameWords(before: string[], after: string[]) {
  let head = 0
  while (head < before.length && head < after.length && before[head] === after[head]) head++
  let tail = 0
  while (
    tail < before.length - head &&
    tail < after.length - head &&
    before[before.length - 1 - tail] === after[after.length - 1 - tail]
  )
    tail++
  const [a, b] = [before.slice(head, before.length - tail), after.slice(head, after.length - tail)]
  const row = b.length + 1
  // Two long texts with nothing in common would take minutes to compare, and nobody could follow that many words anyway.
  const isLong = a.length * b.length > 4_000_000
  const best = new Uint16Array(isLong ? 0 : (a.length + 1) * row)
  if (!isLong)
    for (let i = a.length - 1; i >= 0; i--)
      for (let j = b.length - 1; j >= 0; j--)
        best[i * row + j] =
          a[i] === b[j] ? best[(i + 1) * row + j + 1]! + 1 : Math.max(best[(i + 1) * row + j]!, best[i * row + j + 1]!)
  const pairs: [number, number][] = Array.from({ length: head }, (_, i) => [i, i])
  for (let i = 0, j = 0; !isLong && i < a.length && j < b.length;) {
    if (a[i] === b[j]) pairs.push([head + i++, head + j++])
    else if (best[(i + 1) * row + j]! >= best[i * row + j + 1]!) i++
    else j++
  }
  for (let i = tail; i > 0; i--) pairs.push([before.length - i, after.length - i])
  return pairs
}

const lookOf = ({
  fontFamily,
  fontSize,
  fontWeight,
  fontStyle,
  fontFeatureSettings,
  letterSpacing,
  color,
  textDecorationLine,
  textDecorationColor,
  direction,
}: CSSStyleDeclaration) => ({
  fontFamily,
  fontSize,
  fontWeight,
  fontStyle,
  fontFeatureSettings,
  letterSpacing,
  color,
  textDecorationLine,
  textDecorationColor,
  direction,
})

/** One word and where it stands on the screen. */
export interface Word {
  text: string
  range: Range
  x: number
  y: number
  width: number
  height: number
  look: ReturnType<typeof lookOf>
  clone?: HTMLElement
}
const running = new WeakMap<HTMLElement, { words: Word[]; stop: () => void }>()

/** Every word of an element and where it stands. A word that is on its way counts from where it is seen. */
export function wordsOf(root: HTMLElement): Word[] {
  const origin = root.getBoundingClientRect()
  const old = running.get(root)?.words
  const words: Word[] = []
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
    if (!node.data.trim()) continue
    const look = lookOf(getComputedStyle(node.parentElement!))
    for (const match of node.data.matchAll(/\S+/g)) {
      const range = document.createRange()
      range.setStart(node, match.index)
      range.setEnd(node, match.index + match[0].length)
      const clone = old?.[words.length]?.text === match[0] ? old[words.length]!.clone : undefined
      const box = clone?.isConnected
        ? clone.getBoundingClientRect()
        : (range.getClientRects()[0] ?? range.getBoundingClientRect())
      words.push({
        text: match[0],
        range,
        x: box.left - origin.left,
        y: box.top - origin.top,
        width: box.width,
        height: box.height,
        look,
      })
    }
  }
  return words
}

const glide = "cubic-bezier(0.2, 0.8, 0.2, 1)"
/** One for all texts of the page, because its name is known to the whole page. */
let hidden: Highlight | undefined
function hide(ranges: Range[]) {
  if (!hidden) {
    hidden = new Highlight()
    CSS.highlights.set("words-on-their-way", hidden)
    const sheet = new CSSStyleSheet()
    sheet.replaceSync("::highlight(words-on-their-way) { color: transparent; text-decoration-color: transparent }")
    document.adoptedStyleSheets.push(sheet)
  }
  for (const range of ranges) hidden.add(range)
}

/**
 * After the words of an element have changed: those that stay glide to their new place, those that are gone fade where they were, and new ones fade in.
 * It draws in a layer above the element and does not touch what is in it, so neither React nor an editor notices. Only words in sight move, seen through
 * the nearest element with data-scroll.
 */
export function glideWords(root: HTMLElement, layer: HTMLElement, before: Word[]) {
  running.get(root)?.stop()
  if (still()) return
  if (!("highlights" in CSS)) return void root.animate({ opacity: [0.2, 1] }, 200)
  const after = wordsOf(root)
  const from = new Map(
    sameWords(
      before.map((one) => one.text),
      after.map((one) => one.text),
    ).map(([i, j]) => [j, before[i]!]),
  )
  const kept = new Set(from.values())
  const ranges: Range[] = []
  const [origin, own] = [root.getBoundingClientRect(), layer.getBoundingClientRect()]
  const [left, up] = [origin.left - own.left, origin.top - own.top]
  const seen = root.closest("[data-scroll]")?.getBoundingClientRect() ?? { top: 0, bottom: innerHeight }
  const isSeen = (y: number) => y + origin.top > seen.top - 80 && y + origin.top < seen.bottom + 80
  const clones: HTMLElement[] = []
  const draw = (word: Word) => {
    const clone = document.createElement("span")
    clone.textContent = word.text
    Object.assign(clone.style, {
      position: "absolute",
      whiteSpace: "pre",
      left: `${word.x + left}px`,
      top: `${word.y + up}px`,
      ...word.look,
      lineHeight: `${word.height}px`,
    })
    layer.append(clone)
    clones.push(clone)
    return clone
  }
  let last: Animation | undefined
  for (const word of before)
    if (!kept.has(word) && isSeen(word.y))
      last = draw(word).animate({ opacity: [1, 0] }, { duration: 160, fill: "forwards" })
  after.forEach((word, index) => {
    const old = from.get(index)
    if (!isSeen(word.y) && !(old && isSeen(old.y))) return
    if (old && Math.hypot(old.x - word.x, old.y - word.y) < 0.75) return
    word.clone = draw(word)
    ranges.push(word.range)
    last = old
      ? word.clone.animate(
          { transform: [`translate(${old.x - word.x}px, ${old.y - word.y}px)`, "none"] },
          { duration: 420, easing: glide },
        )
      : word.clone.animate({ opacity: [0, 0, 1] }, { duration: 420, easing: "ease-out" })
  })
  if (!last) return
  if (ranges.length) hide(ranges)
  let isOver = false
  const stop = () => {
    // The next change may already have words of its own on their way.
    if (isOver) return
    isOver = true
    for (const clone of clones) clone.remove()
    for (const range of ranges) hidden?.delete(range)
    if (running.get(root)?.stop === stop) running.delete(root)
  }
  running.set(root, { words: after, stop })
  last.onfinish = stop
}
/** Puts all words of an element where they belong, at once. */
export const stopWords = (root: HTMLElement) => running.get(root)?.stop()
