import { addDays, countOf, minuteOf, weekdayOf } from "./time"

/** From one instant to another, in milliseconds since 1970. */
export type Stretch = [from: number, to: number]

const formats = new Map<string, Intl.DateTimeFormat>()
/** How many milliseconds the clocks of a zone are ahead of UTC at an instant. */
export function offsetOf(zone: string, instant: number) {
  if (!formats.has(zone))
    formats.set(
      zone,
      new Intl.DateTimeFormat("en-US", {
        timeZone: zone,
        hourCycle: "h23",
        year: "numeric",
        month: "numeric",
        day: "numeric",
        hour: "numeric",
        minute: "numeric",
        second: "numeric",
      }),
    )
  const parts = Object.fromEntries(
    formats
      .get(zone)!
      .formatToParts(instant)
      .map(({ type, value }) => [type, Number(value)]),
  )
  const wall = Date.UTC(parts.year!, parts.month! - 1, parts.day, parts.hour, parts.minute, parts.second)
  return wall - Math.floor(instant / 1000) * 1000
}
/** What the clocks of a zone say at an instant, such as "2027-03-28T14:30". */
export const wallIn = (zone: string, instant: number) =>
  new Date(instant + offsetOf(zone, instant)).toISOString().slice(0, 16)
/** The instant at which the clocks of a zone say this. When they say it twice it is the first time, and a time that is left out is the moment of the change. */
export function instantOf(zone: string, wall: string) {
  const plain = countOf(wall) * 864e5 + (wall.length > 10 ? minuteOf(wall.slice(11)) * 6e4 : 0)
  // Clocks change at most once in these two days.
  const [before, after] = [offsetOf(zone, plain - 864e5), offsetOf(zone, plain + 864e5)]
  for (const offset of [before, after]) if (offsetOf(zone, plain - offset) === offset) return plain - offset
  // Every time that is left out leads to the same instant, the one at which the clocks jump.
  let [low, high] = [plain - Math.max(before, after), plain - Math.min(before, after)]
  while (high - low > 6e4) {
    const middle = Math.floor((low + high) / 12e4) * 6e4
    if (middle <= low) break
    if (offsetOf(zone, middle) === before) low = middle
    else high = middle
  }
  return high
}
/** A day in a zone, from midnight to midnight. It has 23 or 25 hours when the clocks change. */
export const dayIn = (zone: string, day: string): Stretch => [instantOf(zone, day), instantOf(zone, addDays(day, 1))]
/** From one time to another on every day of a zone, as far as it lies within these instants. Up to 24:00, and past midnight when to is earlier than from. */
export function eachDay(
  zone: string,
  [start, end]: Stretch,
  from: string,
  to: string,
  isOn: (day: string) => boolean = () => true,
) {
  const all: Stretch[] = []
  const last = wallIn(zone, end).slice(0, 10)
  for (let day = addDays(wallIn(zone, start).slice(0, 10), -1); day <= last; day = addDays(day, 1)) {
    if (!isOn(day)) continue
    const until = to === "24:00" || to <= from ? `${addDays(day, 1)}T${to === "24:00" ? "00:00" : to}` : `${day}T${to}`
    const part: Stretch = [Math.max(start, instantOf(zone, `${day}T${from}`)), Math.min(end, instantOf(zone, until))]
    if (part[0] < part[1]) all.push(part)
  }
  return all
}
/** Whether somebody works on this day of the week. */
export const worksOn =
  (daysOff: number[] = [0, 6]) =>
  (day: string) =>
    !daysOff.includes(weekdayOf(countOf(day)))
/** What lies in all of them. */
export const common = (lists: Stretch[][]) =>
  lists.length
    ? lists.reduce((all, list) =>
        all.flatMap(([a, b]) =>
          list.flatMap(([c, d]): Stretch[] =>
            Math.max(a, c) < Math.min(b, d) ? [[Math.max(a, c), Math.min(b, d)]] : [],
          ),
        ),
      )
    : []
/** Whether one of them holds all of this. */
export const holds = (all: Stretch[], [from, to]: Stretch) => all.some(([a, b]) => a <= from && to <= b)

/** When the sun is up on a day of the calendar, to a few minutes. Nothing when it does not rise, and the whole day when it does not set. */
export function sunOf(day: string, [latitude, longitude]: [latitude: number, longitude: number]): Stretch | undefined {
  const [turn, count] = [Math.PI / 180, countOf(day)]
  // Days since the start of 2000 at noon in this place, and from there where the sun stands.
  const noon = count - 10957 + 0.0008 - longitude / 360
  const mean = (357.5291 + 0.98560028 * noon) % 360
  const center = 1.9148 * Math.sin(mean * turn) + 0.02 * Math.sin(2 * mean * turn) + 0.0003 * Math.sin(3 * mean * turn)
  const along = (mean + center + 180 + 102.9372) % 360
  const middle =
    (count + 0.5 - longitude / 360 + 0.0053 * Math.sin(mean * turn) - 0.0069 * Math.sin(2 * along * turn)) * 864e5
  const tilt = Math.asin(Math.sin(along * turn) * Math.sin(23.4397 * turn))
  const high =
    (Math.sin(-0.833 * turn) - Math.sin(latitude * turn) * Math.sin(tilt)) /
    (Math.cos(latitude * turn) * Math.cos(tilt))
  if (high > 1) return undefined
  const half = high < -1 ? 0.5 : Math.acos(high) / turn / 360
  return [middle - half * 864e5, middle + half * 864e5]
}
/** When the sun is up in a place, as far as it lies within these instants. */
export const sunIn = (zone: string, [start, end]: Stretch, at: [latitude: number, longitude: number]) => {
  const all: Stretch[] = []
  const first = addDays(wallIn(zone, start).slice(0, 10), -1)
  for (let day = first; day <= addDays(first, 3); day = addDays(day, 1)) {
    const sun = sunOf(day, at)
    const part = sun && ([Math.max(start, sun[0]), Math.min(end, sun[1])] as Stretch)
    if (!part || part[0] >= part[1]) continue
    // Where the sun does not set, one day goes on into the next.
    const last = all.at(-1)
    if (last && part[0] - last[1] < 9e5) last[1] = part[1]
    else all.push(part)
  }
  return all
}
