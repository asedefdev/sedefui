import { clean, countOf, dates, sayDay } from "./time"

const short = { day: "numeric", month: "short" } as const

/** From one day to another, as short as the language allows, such as "4 – 7 Jan". */
export function sayDays(from: string, to: string, locale: string) {
  // Over the end of a year a range would name both years, and nearly nobody needs them.
  return from.slice(0, 4) === to.slice(0, 4)
    ? clean(dates(locale, short).formatRange(countOf(from) * 864e5, countOf(to) * 864e5))
    : `${sayDay(from, locale, short)} – ${sayDay(to, locale, short)}`
}
