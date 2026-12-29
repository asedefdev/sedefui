import { countOf, momentOf } from "./time"

/** A time in which a service did not work as it should. */
export interface HealthEvent {
  id: string
  /** On the clock of the reader, such as "2026-12-12T09:14". */
  from: string
  /** Without it, it is still going on. */
  to?: string
  /** "out" when nothing worked, "slow" when it worked badly. */
  is: "out" | "slow"
  /** What it was, in one sentence. */
  why: string
}
type Span = [from: number, to: number]

/** Times that touch or lie over each other become one, so that no minute counts twice. */
function joined(spans: Span[]) {
  const all: Span[] = []
  for (const [from, to] of spans.toSorted((a, b) => a[0] - b[0])) {
    const last = all.at(-1)
    if (last && from <= last[1]) last[1] = Math.max(last[1], to)
    else if (to > from) all.push([from, to])
  }
  return all
}
const spanOf = ({ from, to }: HealthEvent, now: number): Span => [momentOf(from), to ? momentOf(to) : now]

/** The minutes of each day, from the first one on. */
function byDay(spans: Span[], first: number, days: number, now: number) {
  const minutes = Array.from({ length: days }, () => 0)
  for (const [from, to] of joined(spans)) {
    const [start, end] = [Math.max(from, first * 1440), Math.min(to, now)]
    for (let at = start; at < end;) {
      const next = Math.min(end, (Math.floor(at / 1440) + 1) * 1440)
      minutes[Math.floor(at / 1440) - first]! += next - at
      at = next
    }
  }
  return minutes
}

/** How long a service was out and how long it was slow, day by day up to now. What was out and slow at once was out. */
export function healthOf(events: HealthEvent[], days: number, now: string, since?: string) {
  const [end, first] = [momentOf(now), countOf(now) - days + 1]
  const spans = (all: HealthEvent[]) => all.map((one) => spanOf(one, end))
  const out = byDay(spans(events.filter(({ is }) => is === "out")), first, days, end)
  const slow = byDay(spans(events), first, days, end).map((minutes, day) => minutes - out[day]!)
  const start = Math.max(first * 1440, since ? momentOf(since) : 0)
  const total = out.reduce((sum, one) => sum + one, 0)
  // Rounded down: 100% would not be true after a single minute.
  const share = end > start ? Math.max(0, Math.floor(((end - start - total) * 1e4) / (end - start)) / 1e4) : undefined
  /** The first day of which something is known. */
  return { out, slow, share, known: Math.max(0, Math.floor(start / 1440) - first) }
}

/** What happened on a day, the earliest first, and how long each of it took in all. */
export const eventsOn = (events: HealthEvent[], day: number, now: string) =>
  events
    .map((event) => ({ event, span: spanOf(event, momentOf(now)) }))
    .filter(({ span: [from, to] }) => from < (day + 1) * 1440 && to > day * 1440)
    .toSorted((a, b) => a.span[0] - b.span[0])
    .map(({ event, span: [from, to] }) => ({ event, from, to, minutes: to - from }))
