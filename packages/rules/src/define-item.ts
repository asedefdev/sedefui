import type { ItemRules } from "./types"

/** Validates what the type system cannot, then returns the item unchanged. */
export function defineItem(item: ItemRules): ItemRules {
  if (!item.changelog.some((entry) => entry.version === item.version)) {
    throw new Error(`${item.name}: changelog has no entry for version ${item.version}`)
  }
  for (const example of item.examples) {
    if (example.kind !== "bad") continue
    if (!example.violates) {
      throw new Error(`${item.name}: bad example "${example.title}" must say which check it violates`)
    }
    if (!item.checks.includes(example.violates)) {
      throw new Error(
        `${item.name}: example "${example.title}" violates ${example.violates}, which the item does not list`,
      )
    }
  }
  return item
}
