/** A number with what parts its digits, such as 1.250,40 or 12:05. In any script. */
const numbers = /\p{Nd}+(?:[.,:٫٬'’\u00a0\u202f]\p{Nd}+)*/gu
const isDigit = (letter: string | undefined) => letter !== undefined && /\p{Nd}/u.test(letter)

/** The ten digits of the script that a digit belongs to, and which of them it is. */
function scriptOf(letter: string) {
  const code = letter.codePointAt(0)!
  let value = 0
  while (value < 9 && isDigit(String.fromCodePoint(code - value - 1))) value++
  return { value, zero: code - value }
}

interface Digit {
  key: string
  /** Its place in the text. */ index: number
  letter: string
}

/** The digits of every number, counted from its end, so that the ones stay the ones when it gets longer. */
function digitsOf(text: string): Digit[] {
  return [...text.matchAll(numbers)].flatMap((number, order) => {
    const letters = [...number[0]]
    let place = letters.filter(isDigit).length
    let index = number.index
    return letters.flatMap((letter) => {
      const at = index
      index += letter.length
      return isDigit(letter) ? [{ key: `${order}:${--place}`, index: at, letter }] : []
    })
  })
}

const wordsOf = (text: string) => text.replace(numbers, "0")
const countOf = (text: string) => text.match(numbers)?.length ?? 0

interface Column {
  node: Text
  at: number
  to: number
  box: HTMLElement
  range: Range
}

/** All digits that roll at the moment. The theme makes them transparent, and columns of digits lie over them. */
function hidden() {
  if (typeof Highlight === "undefined" || !CSS.highlights) return
  const known = CSS.highlights.get("rolling")
  if (known) return known
  const fresh = new Highlight()
  CSS.highlights.set("rolling", fresh)
  return fresh
}

/**
 * Rolls the digits in the text of an element to their new value. The text itself stays plain and is right at once, for people who
 * copy it, for screen readers and for tests. Digits that did not change do not move.
 */
export function rollDigits(element: HTMLElement) {
  const layer = document.createElement("span")
  layer.className = "rolling"
  layer.ariaHidden = "true"
  const columns = new Map<string, Column>()
  const names = new Map<Text, number>()
  let frame = 0
  let last = 0
  let isPlaced = false

  const drop = (key: string) => {
    const column = columns.get(key)
    if (!column) return
    hidden()?.delete(column.range)
    column.box.remove()
    columns.delete(key)
  }
  const stop = () => {
    cancelAnimationFrame(frame)
    frame = 0
    for (const key of [...columns.keys()]) drop(key)
    names.clear()
    layer.remove()
    if (isPlaced) element.style.position = ""
    isPlaced = false
  }
  const step = (now: number) => {
    // The same speed on every screen, however often it draws. A frame can have begun before the change, and nothing goes back for it.
    const share = 1 - (1 - 0.2) ** (Math.max(0, Math.min(now - last, 34)) / 16.7)
    last = now
    let isMoving = false
    for (const column of columns.values()) {
      column.at = Math.abs(column.to - column.at) < 0.02 ? column.to : column.at + (column.to - column.at) * share
      column.box.style.setProperty("--at", String(column.at))
      isMoving ||= column.at !== column.to
    }
    if (isMoving) frame = requestAnimationFrame(step)
    else stop()
  }

  /** Whether the numbers of a text could follow. A text with more or fewer numbers than before says something else. */
  const roll = (node: Text, before: string, from: Text = node) => {
    const highlight = hidden()
    const name = names.get(from) ?? names.size
    names.set(node, name)
    const digits = digitsOf(node.data)
    const old = new Map(digitsOf(before).map((digit) => [digit.key, digit.letter]))
    const isSame = highlight !== undefined && countOf(before) === countOf(node.data)
    const keys = new Set(digits.map((digit) => `${name}/${digit.key}`))
    for (const key of [...columns.keys()]) if (key.startsWith(`${name}/`) && (!isSame || !keys.has(key))) drop(key)
    if (!isSame) return false

    const moving = digits.filter((digit) => columns.has(`${name}/${digit.key}`) || old.get(digit.key) !== digit.letter)
    if (moving.length === 0) return true
    if (!layer.isConnected || layer.parentNode !== element) element.append(layer)
    if (getComputedStyle(element).position === "static") {
      element.style.position = "relative"
      isPlaced = true
    }
    const origin = layer.getBoundingClientRect()
    const scale = element.offsetWidth ? element.getBoundingClientRect().width / element.offsetWidth : 1
    for (const { key: place, index, letter } of moving) {
      const key = `${name}/${place}`
      const { value, zero } = scriptOf(letter)
      const range = document.createRange()
      range.setStart(node, index)
      range.setEnd(node, index + letter.length)
      const rect = range.getBoundingClientRect()
      const known = columns.get(key)
      if (known) highlight.delete(known.range)
      const was = old.get(place)
      const column = known ?? {
        node,
        at: was ? scriptOf(was).value : -1,
        to: value,
        box: document.createElement("span"),
        range,
      }
      Object.assign(column, { node, to: value, range })
      highlight.add(range)
      // It begins with an empty line, from which a digit that was not there comes in.
      column.box.dataset.digits = [
        " ",
        ...Array.from({ length: 10 }, (_, digit) => String.fromCodePoint(zero + digit)),
      ].join("\n")
      Object.assign(column.box.style, {
        left: `${(rect.left - origin.left) / scale}px`,
        top: `${(rect.top - origin.top) / scale}px`,
        width: `${rect.width / scale}px`,
        height: `${rect.height / scale}px`,
      })
      column.box.style.setProperty("--line", `${rect.height / scale}px`)
      column.box.style.setProperty("--at", String(column.at))
      if (!known) {
        columns.set(key, column)
        layer.append(column.box)
      }
    }
    if (!frame) {
      last = performance.now()
      frame = requestAnimationFrame(step)
    }
    return true
  }

  /** Follows a change of the text. True when more changed than its digits. */
  const follow = (changes: MutationRecord[], isStill: boolean) => {
    const before = new Map<Text, string>()
    let isNew = false
    const swaps = new Map<Text, Text>()
    for (const change of changes) {
      if (layer.contains(change.target)) continue
      if (change.type === "characterData") {
        if (!before.has(change.target as Text)) before.set(change.target as Text, change.oldValue ?? "")
        continue
      }
      const [gone, come] = [change.removedNodes, change.addedNodes].map((nodes) =>
        [...nodes].filter((node) => node !== layer),
      )
      if (gone!.length === 0 && come!.length === 0) continue
      const [one, other] = [gone![0], come![0]]
      // React writes a text anew when something else, such as the layer, lies beside it.
      if (gone!.length === 1 && come!.length === 1 && one instanceof Text && other instanceof Text) {
        const first = swaps.get(one) ?? one
        swaps.set(other, first)
        before.set(other, before.get(one) ?? one.data)
        before.delete(one)
      } else isNew = true
    }
    if (isStill) {
      stop()
      return isNew || before.size > 0
    }
    for (const [node, old] of before) {
      if (!node.isConnected || old === node.data) continue
      if (!roll(node, old, swaps.get(node)) || wordsOf(old) !== wordsOf(node.data)) isNew = true
    }
    return isNew
  }
  return { follow, stop, isRolling: () => columns.size > 0 }
}
