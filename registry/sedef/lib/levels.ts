import { plainOf } from "./names"

/** Something that may be inside another one, such as an account in a group of accounts. */
export interface LevelOption {
  id: string
  name: string
  /** The id of what it is in. Without one it stands at the top. */
  parent?: string
  /** What tells it from others with the same name, such as its number. It is searched too. */
  note?: string
  /** Why it cannot be chosen, such as "closed since March". */
  blocked?: string
}

/** Puts options that only know what they are in into levels. It takes any order, and a hundred thousand of them. */
export function levelsOf<Option extends LevelOption>(options: readonly Option[]) {
  const byId = new Map(options.map((one) => [one.id, one]))
  const inside = new Map<string | undefined, Option[]>()
  for (const one of options) {
    // Something whose place is not known stands at the top, so that it can still be found.
    const at = one.parent !== undefined && byId.has(one.parent) ? one.parent : undefined
    const level = inside.get(at)
    if (level) level.push(one)
    else inside.set(at, [one])
  }
  /** The way down to one, with itself at the end. */
  const wayTo = (id: string | undefined) => {
    const way: Option[] = []
    for (let one = id === undefined ? undefined : byId.get(id); one && !way.includes(one); one = byId.get(one.parent!))
      way.unshift(one)
    return way
  }
  let words: { one: Option; own: string; all: string }[] | undefined
  const read = () => {
    const known = new Map<string, string>()
    const allOf = (one: Option): string => {
      const text = known.get(one.id)
      if (text !== undefined) return text
      // Set first, so that two which hold each other come to an end.
      known.set(one.id, "")
      const parent = one.parent === undefined ? undefined : byId.get(one.parent)
      const all = `${parent ? allOf(parent) : ""} ${plainOf(`${one.name} ${one.note ?? ""}`)}`
      known.set(one.id, all)
      return all
    }
    return options.map((one) => ({ one, own: plainOf(`${one.name} ${one.note ?? ""}`), all: allOf(one) }))
  }
  return {
    get: (id: string) => byId.get(id),
    /** What is right inside one, or at the top. */
    in: (id?: string): readonly Option[] => inside.get(id) ?? [],
    /** How many are in the fullest level. */
    most: [...inside.values()].reduce((most, { length }) => Math.max(most, length), 0),
    wayTo,
    /** Every word has to be in the name or somewhere on the way to it, and one of them in the name. */
    find: (query: string) => {
      const typed = plainOf(query).split(/\s+/).filter(Boolean)
      if (typed.length === 0) return []
      words ??= read()
      const found = words.filter(
        ({ own, all }) => typed.some((word) => own.includes(word)) && typed.every((word) => all.includes(word)),
      )
      const isFirst = ({ own }: { own: string }) => own.startsWith(typed[0]!)
      return [...found.filter(isFirst), ...found.filter((one) => !isFirst(one))].map(({ one }) => one)
    },
  }
}
