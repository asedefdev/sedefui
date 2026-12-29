/** Numbers that look like chance and are the same in every run, so that a test that fails once fails again. */
export function randomFrom(seed: number) {
  let state = seed
  const next = () => {
    state = (state + 0x6d2b79f5) | 0
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state)
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296
  }
  /** A whole number between these two. Both can come. */
  const whole = (least: number, most: number) => least + Math.floor(next() * (most - least + 1))
  return {
    next,
    whole,
    pick: <One>(all: readonly One[]) => all[whole(0, all.length - 1)]!,
    list: <One>(least: number, most: number, make: (index: number) => One) =>
      Array.from({ length: whole(least, most) }, (_, index) => make(index)),
  }
}
