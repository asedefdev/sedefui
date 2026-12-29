/** How much of a code may be dirty or torn and it can still be read: about 7, 15, 25 or 30 percent. */
export type QrLevel = "L" | "M" | "Q" | "H"
/** A code as rows of modules. True is a dark one. The quiet zone around it is not part of it. */
export interface QrCode {
  /** From 1 to 40. */
  version: number
  level: QrLevel
  /** Which of the eight patterns lies over the data. */
  mask: number
  modules: boolean[][]
}

// What follows are the tables and the steps of ISO/IEC 18004, for bytes only, because a link has small letters.
/** Codewords for errors in each block, for the versions 1 to 40. */
const errorWords: Record<QrLevel, number[]> = {
  L: [
    7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30,
    30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
  ],
  M: [
    10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28,
    28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28,
  ],
  Q: [
    13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30,
    30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
  ],
  H: [
    17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30,
    30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
  ],
}
/** Into how many blocks the data is split. */
const blockCount: Record<QrLevel, number[]> = {
  L: [
    1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19,
    20, 21, 22, 24, 25,
  ],
  M: [
    1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33,
    35, 37, 38, 40, 43, 45, 47, 49,
  ],
  Q: [
    1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45,
    48, 51, 53, 56, 59, 62, 65, 68,
  ],
  H: [
    1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51,
    54, 57, 60, 63, 66, 70, 74, 77, 81,
  ],
}
const sideOf = (version: number) => version * 4 + 17
/** Where the small squares lie that help a phone with a large or bent code. */
export function alignmentPlaces(version: number): number[] {
  if (version === 1) return []
  const many = Math.floor(version / 7) + 2
  const step = version === 32 ? 26 : Math.ceil((version * 4 + 4) / (many * 2 - 2)) * 2
  const last = sideOf(version) - 7
  return [6, ...Array.from({ length: many - 1 }, (_, at) => last - step * (many - 2 - at))]
}
/** All codewords of a version, for data and for errors. */
function wordsOf(version: number) {
  const many = version === 1 ? 0 : Math.floor(version / 7) + 2
  const side = sideOf(version)
  // Everything but the three corners, the two lines that count, the format, the version and the small squares.
  const small = many === 0 ? 0 : (many * many - 3) * 25 - (many - 2) * 10
  const bits = side * side - 3 * 64 - 2 * (side - 16) - 31 - (version >= 7 ? 36 : 0) - small
  return Math.floor(bits / 8)
}
const dataWordsOf = (version: number, level: QrLevel) =>
  wordsOf(version) - errorWords[level][version - 1]! * blockCount[level][version - 1]!
/** How many bytes have room in a version. */
export const roomOf = (version: number, level: QrLevel) =>
  Math.floor((dataWordsOf(version, level) * 8 - 4 - (version < 10 ? 8 : 16)) / 8)

/** Multiplies two bytes as numbers of the field that the errors are counted in. */
function times(a: number, b: number) {
  let product = 0
  for (let bit = 7; bit >= 0; bit--) {
    product = (product << 1) ^ ((product >>> 7) * 0x11d)
    product ^= ((b >>> bit) & 1) * a
  }
  return product
}
/** The codewords that let a phone put right what it could not read. */
export function errorWordsFor(data: readonly number[], many: number): number[] {
  const divisor = [...Array<number>(many - 1).fill(0), 1]
  let root = 1
  for (let i = 0; i < many; i++) {
    for (let j = 0; j < many; j++) divisor[j] = times(divisor[j]!, root) ^ (divisor[j + 1] ?? 0)
    root = times(root, 2)
  }
  const rest = Array<number>(many).fill(0)
  for (const byte of data) {
    const factor = byte ^ rest.shift()!
    rest.push(0)
    divisor.forEach((one, at) => {
      rest[at]! ^= times(one, factor)
    })
  }
  return rest
}

/** The bytes with their length in front, filled up to the end. */
function dataWords(bytes: Uint8Array, version: number, level: QrLevel): number[] {
  const bits: number[] = []
  const put = (value: number, many: number) => {
    for (let bit = many - 1; bit >= 0; bit--) bits.push((value >>> bit) & 1)
  }
  const all = dataWordsOf(version, level) * 8
  put(0b0100, 4)
  put(bytes.length, version < 10 ? 8 : 16)
  for (const byte of bytes) put(byte, 8)
  put(0, Math.min(4, all - bits.length))
  put(0, (8 - (bits.length % 8)) % 8)
  for (let filler = 0xec; bits.length < all; filler ^= 0xec ^ 0x11) put(filler, 8)
  return Array.from({ length: all / 8 }, (_, at) => parseInt(bits.slice(at * 8, at * 8 + 8).join(""), 2))
}
/** Splits the data into blocks, adds the words for errors to each, and takes a word of each block in turn. */
function interleave(data: number[], version: number, level: QrLevel): number[] {
  const [many, forErrors] = [blockCount[level][version - 1]!, errorWords[level][version - 1]!]
  const all = wordsOf(version)
  const short = Math.floor(all / many) - forErrors
  // The last blocks have one word more.
  const firstLong = many - (all % many)
  let from = 0
  const blocks = Array.from({ length: many }, (_, at) => {
    const words = data.slice(from, (from += short + (at >= firstLong ? 1 : 0)))
    return { words, errors: errorWordsFor(words, forErrors) }
  })
  return [
    ...Array.from({ length: short + 1 }, (_, at) => blocks.flatMap(({ words }) => words[at] ?? [])).flat(),
    ...Array.from({ length: forErrors }, (_, at) => blocks.map(({ errors }) => errors[at]!)).flat(),
  ]
}

/** The 15 bits that tell a phone the level and the mask. */
export function formatBits(level: QrLevel, mask: number): number {
  const data = ({ L: 1, M: 0, Q: 3, H: 2 }[level] << 3) | mask
  let rest = data
  for (let i = 0; i < 10; i++) rest = (rest << 1) ^ ((rest >>> 9) * 0x537)
  return ((data << 10) | rest) ^ 0x5412
}
/** The 18 bits that tell it the version, from version 7 on. */
export function versionBits(version: number): number {
  let rest = version
  for (let i = 0; i < 12; i++) rest = (rest << 1) ^ ((rest >>> 11) * 0x1f25)
  return (version << 12) | rest
}

/** Which modules a mask turns around, by row and column. */
const masks: ((row: number, column: number) => boolean)[] = [
  (r, c) => (r + c) % 2 === 0,
  (r) => r % 2 === 0,
  (_, c) => c % 3 === 0,
  (r, c) => (r + c) % 3 === 0,
  (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
  (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
  (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
  (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
]

type Grid = (boolean | undefined)[][]
/** Whatever is the same for every text of a version. What is still undefined is for the data. */
function frame(version: number): Grid {
  const side = sideOf(version)
  const grid: Grid = Array.from({ length: side }, () => Array<boolean | undefined>(side).fill(undefined))
  const put = (row: number, column: number, isDark: boolean) => {
    if (row >= 0 && column >= 0 && row < side && column < side) grid[row]![column] = isDark
  }
  for (let at = 0; at < side; at++) {
    put(6, at, at % 2 === 0)
    put(at, 6, at % 2 === 0)
  }
  // Rings around a middle: three large ones in the corners, with a light one around each, and the small ones.
  const square = (row: number, column: number, reach: number, light: number[]) => {
    for (let r = -reach; r <= reach; r++)
      for (let c = -reach; c <= reach; c++)
        put(row + r, column + c, !light.includes(Math.max(Math.abs(r), Math.abs(c))))
  }
  for (const [row, column] of [
    [3, 3],
    [3, side - 4],
    [side - 4, 3],
  ] as const)
    square(row, column, 4, [2, 4])
  const places = alignmentPlaces(version)
  const last = places.length - 1
  places.forEach((row, i) =>
    places.forEach((column, j) => {
      if (!((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0))) square(row, column, 2, [1])
    }),
  )
  // Kept free for the format, which is written with the mask.
  writeFormat(grid, 0)
  if (version >= 7) {
    const bits = versionBits(version)
    for (let at = 0; at < 18; at++) {
      const [a, b] = [side - 11 + (at % 3), Math.floor(at / 3)]
      const isDark = ((bits >>> at) & 1) === 1
      put(a, b, isDark)
      put(b, a, isDark)
    }
  }
  return grid
}
function writeFormat(grid: Grid, bits: number) {
  const side = grid.length
  const bit = (at: number) => ((bits >>> at) & 1) === 1
  for (let at = 0; at < 15; at++) {
    // Around the first corner, past the lines that count.
    if (at < 6) grid[at]![8] = bit(at)
    else if (at < 8) grid[at + 1]![8] = bit(at)
    else if (at === 8) grid[8]![7] = bit(at)
    else grid[8]![14 - at] = bit(at)
    // And once more, split between the two others.
    if (at < 8) grid[8]![side - 1 - at] = bit(at)
    else grid[side - 15 + at]![8] = bit(at)
  }
  grid[side - 8]![8] = true
}
/** The places of the data, in the order it runs: two columns wide, up and down, from the right. */
function pathOf(grid: Grid): [row: number, column: number][] {
  const side = grid.length
  const path: [number, number][] = []
  let isUp = true
  for (let right = side - 1; right > 0; right -= 2) {
    // The line that counts takes a whole column.
    if (right === 6) right = 5
    for (let step = 0; step < side; step++) {
      const row = isUp ? side - 1 - step : step
      for (const column of [right, right - 1]) if (grid[row]![column] === undefined) path.push([row, column])
    }
    isUp = !isUp
  }
  return path
}

/** How hard a code is to read: long runs, blocks, what looks like a corner, and too much of one shade. The mask with the least is taken. */
export function penaltyOf(modules: readonly boolean[][]): number {
  const side = modules.length
  let [penalty, dark] = [0, 0]
  const corner = [true, false, true, true, true, false, true]
  const lines = [modules, modules.map((_, at) => modules.map((row) => row[at]!))]
  for (const all of lines)
    for (const line of all) {
      let run = 1
      for (let at = 1; at <= side; at++) {
        if (at < side && line[at] === line[at - 1]) run++
        else {
          if (run >= 5) penalty += run - 2
          run = 1
        }
      }
      for (let at = 0; at + 7 <= side; at++) {
        if (!corner.every((one, i) => line[at + i] === one)) continue
        // Four light ones on one side. Outside the code it is light too.
        const isLight = (from: number) => [0, 1, 2, 3].every((i) => !line[from + i])
        if (isLight(at - 4)) penalty += 40
        if (isLight(at + 7)) penalty += 40
      }
    }
  for (let r = 0; r < side; r++)
    for (let c = 0; c < side; c++) {
      const one = modules[r]![c]!
      if (one) dark++
      if (r > 0 && c > 0 && one === modules[r - 1]![c] && one === modules[r]![c - 1] && one === modules[r - 1]![c - 1])
        penalty += 3
    }
  const away = Math.abs(dark * 20 - side * side * 10)
  return penalty + Math.max(0, Math.ceil(away / (side * side)) - 1) * 10
}

/**
 * Makes a QR code of a text, in the smallest version that has room for it. It gives undefined when no version has. Give a mask only to compare with another code.
 */
export function qrCode(text: string, level: QrLevel = "M", mask?: number): QrCode | undefined {
  const bytes = new TextEncoder().encode(text)
  const version = Array.from({ length: 40 }, (_, at) => at + 1).find((one) => roomOf(one, level) >= bytes.length)
  if (!version) return undefined
  const words = interleave(dataWords(bytes, version, level), version, level)
  const empty = frame(version)
  const path = pathOf(empty)
  const drawn = (which: number) => {
    const grid = empty.map((row) => [...row])
    path.forEach(([row, column], at) => {
      // What is left over at the end is light.
      const isDark = (((words[at >>> 3] ?? 0) >>> (7 - (at & 7))) & 1) === 1
      grid[row]![column] = isDark !== masks[which]!(row, column)
    })
    writeFormat(grid, formatBits(level, which))
    return grid as boolean[][]
  }
  if (mask !== undefined) return { version, level, mask, modules: drawn(mask) }
  const [best] = masks
    .map((_, which) => ({ mask: which, modules: drawn(which) }))
    .map((one) => ({ ...one, penalty: penaltyOf(one.modules) }))
    .sort((a, b) => a.penalty - b.penalty)
  return { version, level, mask: best!.mask, modules: best!.modules }
}

/** The outline of all dark modules as one path, one unit each. A module is round at every corner where it has no neighbor. */
export function qrPath(modules: readonly boolean[][], round = 0.35): string {
  const isDark = (row: number, column: number) => modules[row]?.[column] ?? false
  let path = ""
  modules.forEach((line, y) => {
    for (let x = 0; x < line.length; x++) {
      if (!line[x]) continue
      // A run in one row is one piece, so that no gap shows between its modules.
      let end = x
      while (line[end + 1]) end++
      const [above, below] = [y - 1, y + 1]
      const free = (row: number, column: number) => !isDark(row, column)
      const [a, b, c, d] = [
        free(above, x) ? round : 0,
        free(above, end) ? round : 0,
        free(below, end) ? round : 0,
        free(below, x) ? round : 0,
      ] as const
      const arc = (r: number, dx: number, dy: number) => (r ? `a${r} ${r} 0 0 1 ${dx * r} ${dy * r}` : "")
      const right = end + 1
      path += `M${x + a} ${y}H${right - b}${arc(b, 1, 1)}V${y + 1 - c}${arc(c, -1, 1)}H${x + d}${arc(d, -1, -1)}V${y + a}${arc(a, 1, -1)}Z`
      x = end
    }
  })
  return path
}
