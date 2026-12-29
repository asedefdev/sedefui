import { addDays } from "@/registry/sedef/lib/time"
import type { ComparedLine } from "@/registry/sedef/ui/compare-lines"
import { dice } from "./numbers"

/** Forty weeks up to the end of 2026. */
export const branchWeeks = Array.from({ length: 40 }, (_, at) => addDays("2026-03-30", at * 7))

const branch = (name: string, from: number, to: number, turn: number, seed: number, opened = 0): ComparedLine => {
  const roll = dice(seed)
  return {
    id: name,
    name,
    values: branchWeeks.map((_, at) => {
      if (at < opened) return undefined
      const share = (at - opened) / (39 - opened)
      const wave = Math.sin(at / turn) * 0.05 + (roll() - 0.5) * 0.06
      return Math.round((from + (to - from) * share ** 1.3) * (1 + wave))
    }),
  }
}
/** Orders by week in every branch. The last one opened in summer. */
export const branches = [
  branch("Hamburg", 612000, 668000, 5, 3),
  branch("İzmir", 318000, 524000, 4, 8),
  branch("Lyon", 487000, 431000, 6, 15),
  branch("Porto", 296000, 402000, 3, 22),
  branch("Gdańsk", 344000, 389000, 5, 31),
  branch("Bergamo", 178000, 372000, 4, 44, 13),
]
/** Six more, all close to each other. */
export const moreBranches = [
  ...branches,
  branch("Rotterdam", 402000, 418000, 4, 51),
  branch("Bilbao", 355000, 396000, 6, 63),
  branch("Aarhus", 281000, 381000, 5, 72),
  branch("Kayseri", 236000, 412000, 3, 81),
  branch("Plzeň", 391000, 377000, 4, 90),
  branch("Ghent", 333000, 405000, 5, 99),
]
