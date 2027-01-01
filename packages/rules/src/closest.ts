/** How alike two names are, from 0 to 1, by the pairs of letters they share. */
function likeness(a: string, b: string): number {
  const pairs = (word: string) => new Set(Array.from({ length: word.length - 1 }, (_, at) => word.slice(at, at + 2)))
  const [one, two] = [pairs(a), pairs(b)]
  return (2 * [...one].filter((pair) => two.has(pair)).length) / (one.size + two.size || 1)
}
/** The names that somebody may have meant, the closest first. */
export const closest = (name: string, names: string[], count = 1) =>
  names
    .map((one) => ({ one, near: likeness(one, name) }))
    .sort((a, b) => b.near - a.near)
    .slice(0, count)
    .map(({ one }) => one)
