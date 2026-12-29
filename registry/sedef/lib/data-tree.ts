import { plainOf } from "./names"

/** One value of nested data, with where it stands and how it differs from the version it is compared with. */
export interface DataRow {
  /** Its path, such as "lines[2].price". What is gone may share it with others, so it begins with a minus, and with one more for each list that it is in. */
  id: string
  /** As code would write it. */
  path: string
  key: string | number
  value: unknown
  /** What stood there before, for "changed". */
  before?: unknown
  state?: "new" | "gone" | "changed"
  /** From 1. */
  level: number
  /** How many stand beside it, and which one it is, from 1. */
  among: number
  at: number
  /** How many values in it are different. */
  changes: number
  isOpen?: boolean
  parent?: string
}
interface Place {
  id: string
  path: string
  level: number
  /** How many records of lists hold it. */
  lists: number
}

const isHolder = (value: unknown): value is Record<string, unknown> | unknown[] =>
  typeof value === "object" && value !== null
/** Whether a value holds others that can be opened. An empty list has nothing to open. */
export const holds = (value: unknown): value is Record<string, unknown> | unknown[] =>
  isHolder(value) && sizeOf(value) > 0
/** How many values stand in one that holds others. */
export const sizeOf = (value: object) => (Array.isArray(value) ? value.length : Object.keys(value).length)

/** The path of a key inside a path, as code would write it. */
export const pathTo = (path: string, key: string | number) =>
  typeof key === "number"
    ? `${path}[${key}]`
    : /^[\p{L}_$][\p{L}\p{N}_$]*$/u.test(key)
      ? path
        ? `${path}.${key}`
        : key
      : `${path}[${JSON.stringify(key)}]`

/** The paths of all that holds a path, the outermost first. */
export function outerOf(path: string) {
  const outer: string[] = []
  let isQuoted = false
  for (let at = 0; at < path.length; at++) {
    if (isQuoted && path[at] === "\\") at++
    else if (path[at] === '"') isQuoted = !isQuoted
    else if (!isQuoted && at > 0 && (path[at] === "." || path[at] === "[")) outer.push(path.slice(0, at))
  }
  return outer
}

const idOf = (one: unknown) => {
  const id = isHolder(one) && !Array.isArray(one) ? one.id : undefined
  return typeof id === "string" || typeof id === "number" ? id : undefined
}
/** The ids of a list in which every record has one of its own. */
function idsOf(list: unknown[]) {
  const ids = list.map(idOf)
  return ids.every((id) => id !== undefined) && new Set(ids).size === ids.length ? ids : undefined
}
/** Two lists, or two records. */
const isAlike = (value: unknown, before: unknown) =>
  isHolder(value) && isHolder(before) && Array.isArray(value) === Array.isArray(before)
interface Pair {
  key: string | number
  value?: unknown
  before?: unknown
  state?: "new" | "gone"
}
/** What stands in a value, beside what stood in the old one. Records in a list are the same when their id is, wherever they stand. */
function pairsOf(value: object, before: unknown): Pair[] {
  const isList = Array.isArray(value)
  if (!isHolder(before) || Array.isArray(before) !== isList)
    return isList
      ? value.map((one, key) => ({ key, value: one }))
      : Object.entries(value).map(([key, one]) => ({ key, value: one }))
  if (!isList) {
    const [now, old] = [value as Record<string, unknown>, before as Record<string, unknown>]
    return [
      ...Object.keys(now).map((key): Pair =>
        Object.hasOwn(old, key) ? { key, value: now[key], before: old[key] } : { key, value: now[key], state: "new" },
      ),
      ...Object.keys(old)
        .filter((key) => !Object.hasOwn(now, key))
        .map((key): Pair => ({ key, value: old[key], state: "gone" })),
    ]
  }
  const old = before as unknown[]
  const [ids, oldIds] = [idsOf(value), idsOf(old)]
  const places = ids && oldIds ? new Map(oldIds.map((id, at) => [id, at])) : undefined
  const pairs = value.map((one, key): Pair => {
    const at = places ? places.get(ids![key]!) : key < old.length ? key : undefined
    return at === undefined ? { key, value: one, state: "new" } : { key, value: one, before: old[at] }
  })
  const kept = places && new Set(ids)
  return pairs.concat(
    old.flatMap((one, key): Pair[] =>
      (kept ? kept.has(oldIds![key]!) : key < value.length) ? [] : [{ key, value: one, state: "gone" }],
    ),
  )
}

const counted = new WeakMap<object, { before: unknown; many: number }>()
/** How many values differ between two versions. One that came or went counts once, with all that is in it. */
export function changesIn(value: unknown, before: unknown): number {
  if (value === before) return 0
  if (!isHolder(value) || !isHolder(before) || Array.isArray(value) !== Array.isArray(before)) return 1
  const known = counted.get(value)
  if (known && known.before === before) return known.many
  const many = pairsOf(value, before).reduce((sum, one) => sum + (one.state ? 1 : changesIn(one.value, one.before)), 0)
  counted.set(value, { before, many })
  return many
}

interface Look {
  /** The version it is compared with. */
  before?: { value: unknown }
  isOpen: (id: string) => boolean
  /** Leaves out all that is the same in both. */
  onlyChanges?: boolean
}
/** The rows that nested data needs. What is closed is not looked at, so data of any size opens at once. */
export function dataRows(value: unknown, { before, isOpen, onlyChanges = false }: Look): DataRow[] {
  const rows: DataRow[] = []
  const walk = (holder: object, old: unknown, compares: boolean, around: Place | undefined) => {
    const pairs = pairsOf(holder, compares ? old : undefined)
    // Compared with something of another kind, all of it is new.
    if (compares && !isAlike(holder, old)) for (const pair of pairs) pair.state = "new"
    const gone = /^-*/.exec(around?.id ?? "")![0]
    const kept = pairs.flatMap((pair) => {
      const isBoth = compares && !pair.state
      const changes = isBoth ? changesIn(pair.value, pair.before) : 0
      return onlyChanges && isBoth && !changes ? [] : [{ pair, isBoth, changes }]
    })
    kept.forEach(({ pair, isBoth, changes }, index) => {
      const path = pathTo(around?.path ?? "", pair.key)
      const id = `${pair.state === "gone" ? "-".repeat((around?.lists ?? 0) + 1) : gone}${path}`
      const isInside = holds(pair.value)
      // A record that became a word, or the other way around, is shown as a new value.
      const isSwapped = isBoth && changes > 0 && !(isInside && isAlike(pair.value, pair.before))
      const row: DataRow = {
        id,
        path,
        key: pair.key,
        value: pair.value,
        level: (around?.level ?? 0) + 1,
        among: kept.length,
        at: index + 1,
        changes,
        parent: around?.id,
      }
      if (pair.state) row.state = pair.state
      else if (isSwapped) Object.assign(row, { state: "changed", before: pair.before })
      if (isInside) row.isOpen = isOpen(id)
      rows.push(row)
      if (isInside && row.isOpen)
        walk(pair.value as object, pair.before, isBoth && !isSwapped, {
          id,
          path,
          level: row.level,
          lists: (around?.lists ?? 0) + (Array.isArray(holder) ? 1 : 0),
        })
    })
  }
  if (isHolder(value)) walk(value, before?.value, before !== undefined, undefined)
  return rows
}

/** The first few plain values of one that holds others, so that it is known without being opened. */
export function firstWords(value: object, say: (value: unknown) => string, many = 3) {
  const words: string[] = []
  const all = Array.isArray(value) ? value : Object.values(value)
  for (let at = 0; at < all.length && at < 12 && words.length < many; at++)
    if (!isHolder(all[at]) && all[at] !== null && all[at] !== "") words.push(say(all[at]))
  return words
}

const plain = (text: string) => (/^[\x20-\x7e]*$/.test(text) ? text.toLowerCase() : plainOf(text))
/** Whether the words are in the key or in the value of a row. */
export const isFound = (key: string | number, value: unknown, text: string) =>
  plain(String(key)).includes(text) || (!isHolder(value) && plain(String(value)).includes(text))
/** Text as it is looked for: without its case and its accents. */
export const asSought = (text: string) => plain(text.trim())

/** Where the words are found, in the order of the data, up to a limit. around holds the ids of all that must be open to see them. */
export function findInData(value: unknown, sought: string, limit = 10_000) {
  const [found, around] = [[] as string[], new Set<string>()]
  const walk = (holder: object, path: string, outer: string[]) => {
    const isList = Array.isArray(holder)
    const all = isList ? holder : Object.entries(holder)
    for (let at = 0; at < all.length && found.length < limit; at++) {
      const [key, one] = isList ? [at, all[at]] : (all[at] as [string, unknown])
      const isHit = isFound(key, one, sought)
      if (!isHit && !isHolder(one)) continue
      const own = pathTo(path, key)
      if (isHit) {
        found.push(own)
        for (const id of outer) around.add(id)
      }
      if (isHolder(one)) walk(one, own, [...outer, own])
    }
  }
  if (sought && isHolder(value)) walk(value, "", [])
  return { found, around }
}
