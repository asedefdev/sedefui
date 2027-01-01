import * as React from "react"
import { cn } from "cn"

import { Badge } from "@/registry/sedef/ui/badge"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

/** Who or what has used a part of the allowance. */
interface UsagePart {
  id: string
  name: string
  /** A small Avatar. Leave it out for what has no face anymore, such as deleted agents. */
  face?: React.ReactNode
  /** Its part of the whole allowance, from 0 to 100, and not of what is used. */
  value: number
}
interface UsageLabels {
  /** From warnFrom on, such as "Almost used up". Two or three words. */
  near: string
  /** At 100, such as "Used up". */
  over: string
  /** Stands below while nothing is used, such as "Nothing used yet." */
  empty: string
}
interface UsageProps extends Omit<React.ComponentProps<"section">, "children"> {
  /** The time it is about, such as "This month". It names the measure, too. */
  period: string
  /** When it starts again, such as "Starts again on the first of the month." */
  reset: string
  /** How much of the allowance is used, from 0 to 100. */
  value: number
  /** Who used it, from the most to the least. */
  parts?: UsagePart[]
  /** From where on it warns. 80 by default. */
  warnFrom?: number
  locale: string
  labels: UsageLabels
}

const within = (value: number) => Math.min(100, Math.max(0, value))

/** How much of a fixed allowance is used, and by whom. Each one has its own piece of the bar under its name, at its place in the whole. */
function Usage({ className, period, reset, value, parts = [], warnFrom = 80, locale, labels, ...props }: UsageProps) {
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 })
  // It never says more than was used: 99.6 is not yet all of it, and a little is not nothing.
  const say = (share: number) =>
    share > 0 && share < 1 ? `<${percent.format(0.01)}` : percent.format(Math.floor(within(share) + 1e-6) / 100)
  const state = value >= 100 ? "over" : value >= warnFrom ? "near" : undefined
  // The parts are rounded, so their sum may be a little off. They must still end where the bar does.
  const sum = parts.reduce((all, part) => all + part.value, 0)
  const scale = sum > 0 ? within(value) / sum : 0
  const starts = parts.map((_, index) => parts.slice(0, index).reduce((all, part) => all + part.value, 0) * scale)
  return (
    <section
      data-slot="usage"
      data-state={state}
      className={cn("flex min-w-0 flex-col gap-(--space-stack) text-sm", className)}
      {...props}
    >
      <div className="flex min-w-0 flex-col">
        <div className="relative flex min-h-[calc(var(--mark-size)+0.5rem)] min-w-0 flex-wrap items-center gap-x-(--space-item)">
          <p className="min-w-0 flex-1 basis-[min(100%,5em)] wrap-anywhere text-muted-foreground">{period}</p>
          {/* As long as there is nothing to say, it fades out above the row and takes no room from the words. */}
          <span
            className={cn(
              "ms-auto grid shrink-0 justify-items-end *:col-start-1 *:row-start-1",
              !state && "pointer-events-none absolute end-0",
            )}
          >
            {(["near", "over"] as const).map((one) => (
              <Badge
                key={one}
                variant={one === "near" ? "warning" : "destructive"}
                share={one === "near" ? value / 100 : undefined}
                aria-hidden={state !== one}
                className={cn("transition duration-300 motion-reduce:transition-none", state !== one && "opacity-0")}
              >
                {labels[one]}
              </Badge>
            ))}
          </span>
        </div>
        {/* The widest it gets is 100%, and that fits on a phone with very large text as well. */}
        <p className="text-[min(3rem,14vw)]/none font-medium tracking-tight">
          <RollingNumber>{say(value)}</RollingNumber>
        </p>
      </div>
      <div
        role="meter"
        aria-label={period}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={within(value)}
        aria-valuetext={state ? `${say(value)}, ${labels[state]}` : say(value)}
        className="h-3 overflow-hidden rounded-full bg-bed"
      >
        <div
          style={{ width: `${within(value)}%` }}
          className={cn(
            "h-full rounded-full bg-brand transition-[width] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
            value > 0 && "min-w-3",
          )}
        />
      </div>
      {value > 0 ? (
        parts.length > 0 && (
          <ul data-slot="usage-parts" className="flex min-w-0 flex-col gap-(--space-item)">
            {parts.map((part, index) => (
              <li
                key={part.id}
                className="relative flex min-h-(--control-height) min-w-0 flex-wrap items-center gap-x-(--space-item) pb-2"
              >
                <span
                  aria-hidden="true"
                  data-slot="usage-part"
                  style={{
                    insetInlineStart: `min(${starts[index]}%, 100% - 0.375rem)`,
                    width: `${part.value * scale}%`,
                  }}
                  className={cn(
                    "absolute bottom-0 h-1 rounded-full bg-brand transition-[width,inset-inline-start] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
                    part.value > 0 && "min-w-1.5",
                  )}
                />
                <span aria-hidden="true" className="w-[calc(var(--mark-size)+0.375rem)] shrink-0">
                  {part.face}
                </span>
                <span className="min-w-0 flex-1 basis-[min(100%,3em)] truncate" title={part.name}>
                  {part.name}
                </span>
                <RollingNumber className="ms-auto shrink-0 font-medium">{say(part.value)}</RollingNumber>
              </li>
            ))}
          </ul>
        )
      ) : (
        <p className="text-pretty text-muted-foreground">{labels.empty}</p>
      )}
      <p className="text-xs text-pretty text-muted-foreground">{reset}</p>
    </section>
  )
}

export { Usage, type UsageLabels, type UsagePart, type UsageProps }
