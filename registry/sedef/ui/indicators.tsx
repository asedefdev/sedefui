"use client"

import * as React from "react"
import { Radio } from "@base-ui/react/radio"
import { RadioGroup } from "@base-ui/react/radio-group"
import { cn } from "cn"

import { ArrowDownIcon, ArrowUpIcon, TriangleAlertIcon } from "@/registry/sedef/lib/icons"
import { lightOnMove, smoothText } from "@/registry/sedef/lib/motion"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

/** One number that is kept an eye on. */
interface Indicator {
  id: string
  /** Two or three words, such as "Average order". */
  label: string
  value: number
  format: (value: number) => string
  /** What it is compared with, in words, such as "15% above last year". The arrow says no more than the text does. */
  change?: { direction: "up" | "down" | "same"; text: string }
  /** Something is wrong with it, such as "Over 5% limit". It stands in the place of the change. */
  alert?: string
}

interface IndicatorsProps {
  className?: string
  /** Says what they are about, or what choosing one does. */
  label: string
  /** Two to six. */
  items: Indicator[]
  /** The id of the one that the rest of the screen shows. */
  value?: string
  /** Without it they are only read, and no plate lies under them. */
  onValueChange?: (id: string) => void
}

/** Where the plate lies, for as many columns as the container has room for. */
const layout =
  "grid-cols-[repeat(var(--columns),minmax(0,1fr))] [--columns:2] [--column:var(--narrow-column)] [--row:var(--narrow-row)] [--rows:var(--narrow-rows)] @xl/indicators:[--columns:var(--wide-columns)] @xl/indicators:[--column:var(--wide-column)] @xl/indicators:[--row:var(--wide-row)] @xl/indicators:[--rows:var(--wide-rows)] @5xl/indicators:[--columns:var(--all)] @5xl/indicators:[--column:var(--at)] @5xl/indicators:[--row:0] @5xl/indicators:[--rows:1]"
const edges =
  "start-[calc(var(--plate-inset)+(100%-2*var(--plate-inset))*var(--column)/var(--columns))] end-[calc(var(--plate-inset)+(100%-2*var(--plate-inset))*(var(--columns)-1-var(--column))/var(--columns))] top-[calc(var(--plate-inset)+(100%-2*var(--plate-inset))*var(--row)/var(--rows))] bottom-[calc(var(--plate-inset)+(100%-2*var(--plate-inset))*(var(--rows)-1-var(--row))/var(--rows))]"
const corner = "rounded-[max(0px,calc(var(--radius)*1.5-var(--plate-inset)))]"

function Content({ label, value, format, change, alert }: Indicator) {
  const Arrow = change?.direction === "down" ? ArrowDownIcon : ArrowUpIcon
  return (
    <>
      <span
        data-slot="indicator-label"
        className="truncate transition-colors duration-200 group-data-checked/indicator:text-foreground motion-reduce:transition-none"
        title={label}
      >
        {label}
      </span>
      <span className="text-2xl font-medium tracking-tight text-foreground">
        <RollingNumber>{format(value)}</RollingNumber>
      </span>
      <span
        data-slot="indicator-note"
        data-alert={alert ? "" : undefined}
        className="flex min-h-[1lh] min-w-0 items-center gap-1 text-xs transition-colors duration-200 data-alert:text-warning motion-reduce:transition-none"
      >
        {alert ? (
          <TriangleAlertIcon className="size-3.5 shrink-0" />
        ) : (
          change && change.direction !== "same" && <Arrow className="size-3 shrink-0" />
        )}
        <span ref={smoothText} className="truncate tabular-nums" title={alert ?? change?.text}>
          {alert ?? change?.text}
        </span>
      </span>
    </>
  )
}

/** The few numbers a screen is about, on one bed. The plate lies on the one that the rest of the screen shows. */
function Indicators({ className, label, items, value, onValueChange }: IndicatorsProps) {
  const at = items.findIndex(({ id }) => id === value)
  // The front edge leaves first, so it matters which way the plate goes.
  const [move, setMove] = React.useState({ at, isBack: false })
  if (move.at !== at) setMove({ at, isBack: at < move.at })
  const all = items.length
  const wide = all < 5 ? all : 3
  const shape = {
    "--all": all,
    "--at": at,
    "--wide-columns": wide,
    "--wide-column": at % wide,
    "--wide-row": Math.floor(at / wide),
    "--wide-rows": Math.ceil(all / wide),
    "--narrow-column": at % 2,
    "--narrow-row": Math.floor(at / 2),
    "--narrow-rows": Math.ceil(all / 2),
  } as React.CSSProperties
  const bed = cn(
    "relative isolate grid auto-rows-fr rounded-2xl bg-bed p-(--plate-inset) text-sm text-muted-foreground",
    layout,
  )
  const one = cn(
    "group/indicator flex min-w-0 flex-col gap-0.5 px-[calc(var(--space-inset)*0.75)] py-[calc(var(--space-item)*1.25)] text-start",
    corner,
  )
  return (
    <div data-slot="indicators" className={cn("@container/indicators min-w-0", className)}>
      {onValueChange ? (
        <RadioGroup
          aria-label={label}
          value={value ?? null}
          onValueChange={(id) => onValueChange(id as string)}
          style={shape}
          className={bed}
        >
          <span
            ref={lightOnMove}
            aria-hidden="true"
            data-slot="indicators-plate"
            data-back={move.isBack ? "" : undefined}
            data-on={at >= 0 ? "" : undefined}
            className={cn(
              "nacre absolute -z-1 bg-plate shadow-raised opacity-0 data-on:opacity-100 [transition:inset-inline-start_400ms_var(--ease),inset-inline-end_200ms_var(--ease),top_300ms_var(--ease),bottom_300ms_var(--ease),opacity_200ms] [--ease:cubic-bezier(0.2,0.8,0.2,1)] data-back:[transition-duration:200ms,400ms,300ms,300ms,200ms] motion-reduce:[transition:none]",
              edges,
              corner,
            )}
          />
          {items.map((item) => (
            <Radio.Root
              key={item.id}
              value={item.id}
              data-slot="indicator"
              className={cn(
                one,
                "cursor-default transition-colors duration-200 outline-hidden select-none hover:bg-foreground/4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-checked:hover:bg-transparent motion-reduce:transition-none",
              )}
            >
              <Content {...item} />
            </Radio.Root>
          ))}
        </RadioGroup>
      ) : (
        <div role="list" aria-label={label} style={shape} className={bed}>
          {items.map((item) => (
            <div key={item.id} role="listitem" data-slot="indicator" className={one}>
              <Content {...item} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export { type Indicator, Indicators }
