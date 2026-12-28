/** Months are text, "2026-10", because a month has no time zone. Several in a row are "2026-10/2026-12", as in ISO 8601. */
const pattern = /^(\d{4}-(?:0[1-9]|1[0-2]))(?:\/(\d{4}-(?:0[1-9]|1[0-2])))?$/

/** Months as numbers, so that they can be compared. */
export const countOf = (month: string) => Number(month.slice(0, 4)) * 12 + Number(month.slice(5, 7)) - 1
/** Months counted from the year 0, as "2026-09". */
export const monthOf = (count: number) =>
  `${String(Math.floor(count / 12)).padStart(4, "0")}-${String((count % 12) + 1).padStart(2, "0")}`
/** The first day of a counted month, in UTC. */
export const dateOf = (count: number) => new Date(Date.UTC(Math.floor(count / 12), count % 12, 1))

/** The first and the last month of a value. Nothing for a text that is no month, so it can also check what a form has sent. */
export function monthsOf(value: string | undefined) {
  const [, from, to = from] = pattern.exec(value ?? "") ?? []
  return from && to && from <= to ? { from, to } : undefined
}

/** Says a value of MonthPicker in words, such as "October – December 2026". */
export function formatMonths(value: string, locale: string) {
  const months = monthsOf(value)
  if (!months) return ""
  const [from, to] = [dateOf(countOf(months.from)), dateOf(countOf(months.to))]
  const format = new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
    calendar: "gregory",
  })
  // Servers and browsers do not agree on which kind of space goes around the dash.
  return (months.from === months.to ? format.format(from) : format.formatRange(from, to)).replace(/\s/g, " ")
}
