/**
 * Days are text, "2027-01-12", times are "09:00", and moments are both, "2027-01-12T09:00". None of them has a time zone, so nothing
 * moves when a server or somebody in another country reads it. To count with them, they become days or minutes since 1970.
 */
export const countOf = (day: string) => Math.round(Date.parse(`${day.slice(0, 10)}T00:00:00Z`) / 864e5)
/** Days counted from 1970, as "2026-09-28". */
export const dayOf = (count: number) => new Date(count * 864e5).toISOString().slice(0, 10)
/** 0 is Sunday. */
export const weekdayOf = (count: number) => (((count + 4) % 7) + 7) % 7
/** The day that is so many days later. A number below 0 goes back. */
export const addDays = (day: string, days: number) => dayOf(countOf(day) + days)
/** The day on which the week of this day began. first is the day that weeks begin with, 0 for Sunday. */
export const startOfWeek = (day: string, first = 1) => addDays(day, -((weekdayOf(countOf(day)) - first + 7) % 7))

/** "09:30" as minutes since midnight. */
export const minuteOf = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5))
/** Minutes since midnight, as "09:30". */
export const timeOf = (minute: number) =>
  `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`
/** A day without a time begins at midnight. */
export const momentOf = (text: string) => countOf(text) * 1440 + (text.length > 10 ? minuteOf(text.slice(11)) : 0)
/** Minutes counted from 1970, as "2026-09-28T09:30". */
export const textOf = (moment: number) =>
  `${dayOf(Math.floor(moment / 1440))}T${timeOf(((moment % 1440) + 1440) % 1440)}`
/** What the clock on the wall says at an instant, where the reader is. */
export const wallOf = (instant: number) => textOf(Math.floor(instant / 6e4) - new Date(instant).getTimezoneOffset())
/** The nearest step. */
export const snap = (minute: number, step = 15) => Math.round(minute / step) * step

/** One time, "09:00", or two, "09:00/10:30". Nothing for a text that is no time, so it can also check what a form has sent. */
export function timesOf(value: string | undefined) {
  const [, from, to] = /^((?:[01]\d|2[0-3]):[0-5]\d)(?:\/((?:[01]\d|2[0-3]):[0-5]\d|24:00))?$/.exec(value ?? "") ?? []
  if (!from || (to && to <= from)) return undefined
  return { from: minuteOf(from), to: to ? minuteOf(to) : undefined }
}

const digits: Record<string, string> = Object.fromEntries(
  [..."٠١٢٣٤٥٦٧٨٩", ..."۰۱۲۳۴۵۶۷۸۹"].map((digit, index) => [digit, String(index % 10)]),
)
/** Reads what people type: 9, 930, 9.30, 14:05, 2pm, ٩:٣٠ ص. */
export function readTime(typed: string) {
  const text = typed
    .replace(/[٠-٩۰-۹]/g, (digit) => digits[digit]!)
    .trim()
    .toLowerCase()
    .replace("ص", "am")
    .replace("م", "pm")
    .replace(/([ap])\.m\.?$/, "$1m")
  const [, first, second, half] =
    /^(\d{1,2})(?:[^\da-z]*(\d{2})\s*|[^\da-z]*)(am|pm)?$/.exec(text) ?? /^(\d)(\d{2})\s*(am|pm)?$/.exec(text) ?? []
  if (!first) return undefined
  const hour = half ? (Number(first) % 12) + (half === "pm" ? 12 : 0) : Number(first)
  const minute = Number(second ?? 0)
  return hour < 24 && minute < 60 && !(half && Number(first) > 12) ? hour * 60 + minute : undefined
}

const formats = new Map<string, Intl.DateTimeFormat>()
/** A format for days. Each one is made once, because making them is slow. */
export function dates(locale: string, options: Intl.DateTimeFormatOptions) {
  const key = locale + JSON.stringify(options)
  if (!formats.has(key))
    formats.set(key, new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC", calendar: "gregory" }))
  return formats.get(key)!
}
/** Servers and browsers do not agree on which kind of space stands where. */
export const clean = (text: string) => text.replace(/\s/g, " ")
/** A number as the language writes it. */
export const sayNumber = (value: number, locale: string) => new Intl.NumberFormat(locale).format(value)
/** A day in words. */
export const sayDay = (day: string, locale: string, options: Intl.DateTimeFormatOptions) =>
  clean(dates(locale, options).format(countOf(day) * 864e5))
/** The locale says whether an hour goes to 12 or to 24. To choose, add it to the locale: "ar-EG-u-hc-h23". */
export function sayTime(minute: number, locale: string) {
  const isShort = dates(locale, { hour: "numeric" }).resolvedOptions().hour12
  const said = clean(
    dates(locale, { hour: isShort ? "numeric" : "2-digit", minute: "2-digit" }).format((minute % 1440) * 6e4),
  )
  return locale.startsWith("tr") ? said.replace(":", ".") : said
}
/** Two times with a dash between them. */
export const sayRange = (from: number, to: number, locale: string) =>
  `${sayTime(from, locale)} – ${sayTime(to, locale)}`
/** Such as "1 hr 30 min" or "2 days 4 hr". A number and its unit stay on one line. */
export function sayLength(length: number, locale: string) {
  // First to whole minutes, or 59.7 of them would be "60 min".
  const minutes = Math.round(length)
  const unit = (value: number, unit: string) =>
    clean(new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay: "short" }).format(value)).replace(
      " ",
      "\u00a0",
    )
  const [days, hours, rest] = [Math.floor(minutes / 1440), Math.floor((minutes % 1440) / 60), minutes % 60]
  const said = [
    days > 0 && unit(days, "day"),
    hours > 0 && unit(hours, "hour"),
    days === 0 && (rest > 0 || hours === 0) && unit(rest, "minute"),
  ]
    .filter(Boolean)
    .join(" ")
  // A full stop after a short unit would end the sentence around it.
  return locale.startsWith("tr") ? said.replaceAll(".", "") : said
}
/** Says from when to when in words. Two days mean whole days, and the last one belongs to it. */
export function sayWhen({ start, end }: { start: string; end: string }, locale: string) {
  const day = { weekday: "long", day: "numeric", month: "long" } as const
  if (start.length === 10)
    return start === end
      ? sayDay(start, locale, day)
      : clean(
          dates(locale, { day: "numeric", month: "long" }).formatRange(countOf(start) * 864e5, countOf(end) * 864e5),
        )
  const [from, to] = [momentOf(start), momentOf(end)]
  if (to - from < 1440) return `${sayDay(start, locale, day)}, ${sayRange(from, to, locale)}`
  const say = (moment: string, minute: number) =>
    `${sayDay(moment, locale, { day: "numeric", month: "long" })} ${sayTime(minute, locale)}`
  return `${say(start, from)} – ${say(end, to)}`
}
