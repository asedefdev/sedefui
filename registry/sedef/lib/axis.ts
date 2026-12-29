/** Steps of a scale that holds both numbers, such as 0, 200 and 400. The first and the last one are where the drawing ends. */
export function axisOf(low: number, high: number, many = 3) {
  const rough = (high - low || Math.abs(high) || 1) / many
  const power = 10 ** Math.floor(Math.log10(rough))
  const unit = ([1, 2, 2.5, 5].find((one) => one * power >= rough * 0.999) ?? 10) * power
  const [from, to] = [Math.floor(low / unit + 1e-9), Math.ceil(high / unit - 1e-9)]
  // Counted in whole steps, or 0.1 three times would be 0.30000000000000004.
  return Array.from({ length: Math.max(1, to - from) + 1 }, (_, index) =>
    Number(((from + index) * unit).toPrecision(12)),
  )
}

/** The places at which a new month begins, and never more than fit. Each one is an index of the dates. */
export function monthStarts(dates: string[], most = 13) {
  const starts = dates.flatMap((date, index) =>
    index < dates.length - 1 && (index ? date.slice(0, 7) !== dates[index - 1]!.slice(0, 7) : date.endsWith("-01"))
      ? [index]
      : [],
  )
  return starts.filter((_, order) => order % Math.ceil(starts.length / most) === 0)
}

/**
 * Puts names beside the places they belong to, so that none lies on another. Each one stays as near as it can, and their order stays.
 * It takes and returns the middle of each name.
 */
export function apart(wishes: number[], gap: number, room: number) {
  const order = wishes.map((_, index) => index).sort((a, b) => wishes[a]! - wishes[b]! || a - b)
  const step = Math.min(gap, room / Math.max(1, wishes.length))
  /** Names that touch move as one, around the middle of what they wish. */
  const groups: { sum: number; many: number }[] = []
  const topOf = ({ sum, many }: { sum: number; many: number }) =>
    Math.min(room - step * (many - 0.5), Math.max(step / 2, sum / many))
  for (const index of order) {
    let group = { sum: wishes[index]!, many: 1 }
    for (let last = groups.at(-1); last && topOf(last) + last.many * step > topOf(group); last = groups.at(-1)) {
      groups.pop()
      group = { sum: last.sum + group.sum - group.many * last.many * step, many: last.many + group.many }
    }
    groups.push(group)
  }
  const places = Array.from({ length: wishes.length }, () => 0)
  let at = 0
  for (const group of groups)
    for (let index = 0; index < group.many; index++) places[order[at++]!] = topOf(group) + index * step
  return places
}
