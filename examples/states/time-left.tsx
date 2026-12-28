"use client"

import { Button } from "@/registry/sedef/ui/button"
import { TimeLeft } from "@/registry/sedef/ui/time-left"

const now = Date.parse("2027-01-12T10:24:08Z")

export function TimeLeftStates({ long }: { long: boolean }) {
  const [left, soon, over, what, after, more] = long
    ? [
        "kaldı",
        "kaldı, az zaman var",
        "Süre doldu",
        "Bu saate kadar yanıt gelmezse ajan bekler, hiçbir ödeme yapmaz ve size yarın sabah yeniden sorar.",
        "Yanıt gelmedi. Ajan bekliyor, hiçbir ödeme yapmadı.",
        "30 dk ekle",
      ]
    : [
        "left",
        "left, answer soon",
        "Time is up",
        "Without an answer, the agent waits.",
        "The agent waits.",
        "Add 30 min",
      ]
  const common = { now, locale: long ? "tr-TR" : "en-GB", labels: { left: left!, soon: soon!, over: over! } }
  const at = (seconds: number) => ({ start: now + (seconds - 8 * 3600) * 1000, end: now + seconds * 1000 })
  const lasts = [2 * 86400 + 4 * 3600, 23760, 2532, 292, 0]
  return (
    <div className="flex max-w-md flex-col gap-8">
      {lasts.map((seconds) => (
        <TimeLeft
          key={seconds}
          {...common}
          {...at(seconds)}
          after={after}
          action={
            <Button size="sm" variant="secondary">
              {more}
            </Button>
          }
        >
          {what}
        </TimeLeft>
      ))}
      <TimeLeft {...common} {...at(9000)} />
      {lasts.map((seconds) => (
        <TimeLeft
          key={seconds}
          variant="line"
          {...common}
          {...at(seconds)}
          action={
            <Button size="sm" variant="ghost">
              {more}
            </Button>
          }
        />
      ))}
    </div>
  )
}
