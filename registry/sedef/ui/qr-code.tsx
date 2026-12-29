"use client"

import * as React from "react"
import { cn } from "cn"

import { smoothText } from "@/registry/sedef/lib/motion"
import { qrCode, qrPath } from "@/registry/sedef/lib/qr"
import { momentOf, sayDay, sayTime, wallOf } from "@/registry/sedef/lib/time"
import { useNow } from "@/registry/sedef/lib/use-now"
import { Button } from "@/registry/sedef/ui/button"

interface QrCodeLabels {
  /** What the drawing is, for people who hear the page, such as "QR code". */
  code: string
  /** Stands there while there is no value yet, such as "Making the code". */
  making: string
  /** Says when it ends, such as "Works until 14:30". On another day, when has the day too. */
  until?: (when: string) => string
  /** Such as "This code has ended". */
  ended?: string
  /** Names the button that makes a new one, such as "New code". */
  renew?: string
  /** The text is longer than any code can hold, such as "This link is too long for a code". */
  tooLong?: string
}
interface QrCodeProps {
  /** What a phone reads, such as a link. Until there is one, the plate waits. */
  value: string | undefined
  /** What the phone opens, such as "Sign the delivery on your phone". */
  label: string
  /** The last moment it works, as on the clock of the reader, such as "2027-01-12T14:30". Then the code goes away, so that nobody reads it in vain. */
  until?: string
  /** Makes a new one. Give the new value and the new until when it is done. */
  onRenew?: () => void | Promise<void>
  /** Such as "en". */
  locale: string
  labels: QrCodeLabels
  className?: string
}

/** The standard asks for four light modules on each side. */
const quiet = 4
/** A phone looks for dark on light. So both keep the hue of the theme, and never change places, also in the dark. */
const [light, dark] = ["oklch(from var(--foreground) 0.975 calc(c * 0.3) h)", "oklch(from var(--foreground) 0.22 c h)"]

/** A link for a phone, as a code to point the camera at. It says what it opens and until when, and can be read in the dark too. */
function QrCode({ value, label, until, onRenew, locale, labels, className }: QrCodeProps) {
  const id = React.useId()
  const now = useNow(until ? 60_000 : undefined)
  const [isPending, setPending] = React.useState(false)
  const code = React.useMemo(() => {
    const made = value ? qrCode(value) : undefined
    return made && { side: made.modules.length + 2 * quiet, path: qrPath(made.modules) }
  }, [value])
  const today = now === undefined ? undefined : wallOf(now)
  const isOver = until !== undefined && today !== undefined && momentOf(today) >= momentOf(until)
  const isMaking = !value
  const isTooLong = !isMaking && !code

  const when = () => {
    if (!until || !today) return ""
    const time = sayTime(momentOf(until), locale)
    if (until.slice(0, 10) === today.slice(0, 10)) return time
    return `${sayDay(until, locale, { day: "numeric", month: "long" })}, ${time}`
  }
  const state = isMaking
    ? labels.making
    : isTooLong
      ? labels.tooLong
      : isOver
        ? labels.ended
        : today && until
          ? labels.until?.(when())
          : ""
  const renew = async () => {
    setPending(true)
    try {
      await onRenew!()
    } finally {
      setPending(false)
    }
  }

  return (
    <div data-slot="qr-code" className={cn("@container w-full min-w-0 text-sm", className)}>
      <div className="flex flex-col items-center gap-(--space-stack) text-center @md:flex-row @md:gap-(--space-section) @md:text-start">
        <div
          aria-busy={isMaking || isPending || undefined}
          // Large codes get more room, so that a camera can still tell their modules apart.
          style={{ backgroundColor: light, width: `max(12.5rem, ${(code?.side ?? 0) * 3.5}px)` }}
          className="nacre nacre-wait relative isolate aspect-square max-w-full shrink-0 rounded-2xl shadow-raised"
        >
          {code && (
            <svg
              key={value}
              role="img"
              aria-label={labels.code}
              aria-describedby={`${id}-label`}
              viewBox={`${-quiet} ${-quiet} ${code.side} ${code.side}`}
              data-over={isOver ? "" : undefined}
              // The outline closes the hair of light that a screen leaves between two rows.
              strokeWidth={0.04}
              style={{ fill: dark, stroke: dark }}
              className="absolute inset-0 size-full transition-opacity duration-300 data-over:opacity-6 motion-reduce:transition-none starting:opacity-0"
            >
              <path d={code.path} />
            </svg>
          )}
        </div>
        <div className="flex max-w-xs min-w-0 flex-col items-center @md:items-start">
          <p id={`${id}-label`} className="text-base leading-snug font-medium text-pretty">
            {label}
          </p>
          <p role="status" className="mt-1 min-h-lh text-pretty text-muted-foreground">
            <span ref={smoothText} className="tabular-nums">
              {state}
            </span>
          </p>
          {onRenew && labels.renew && (
            <div
              // Its place is kept, so that nothing moves when the code ends.
              inert={!isOver}
              data-on={isOver ? "" : undefined}
              className="mt-(--space-stack) opacity-0 transition-opacity duration-300 data-on:opacity-100 motion-reduce:transition-none"
            >
              <Button pending={isPending} onClick={() => void renew()}>
                {labels.renew}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export { QrCode, type QrCodeLabels, type QrCodeProps }
