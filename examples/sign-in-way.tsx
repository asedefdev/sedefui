import { cn } from "cn"

import { CheckIcon } from "@/registry/sedef/lib/icons"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

interface WayStopProps {
  title: string
  text: string
  state: "open" | "now" | "done"
  /** Read out after a stop that is done. */
  done: string
  isLast?: boolean
  /** Such as how tall it stays, whatever it says. */
  className?: string
}

/** One stop on a way that is walked once. The line to the next one fills when it is done. */
export function WayStop({ title, text, state, done, isLast = false, className }: WayStopProps) {
  const isDone = state === "done"
  return (
    <li aria-current={state === "now" ? "step" : undefined} className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-4">
      <span aria-hidden="true" className="flex flex-col items-center">
        <span
          className={cn(
            "grid size-6 place-items-center rounded-full transition-colors duration-300 motion-reduce:transition-none",
            isDone ? "bg-foreground text-background" : state === "now" ? "bg-foreground/20" : "bg-foreground/8",
          )}
        >
          {/* sedef-ignore no-raw-values: The length of the drawn line, which is not a size. */}
          <CheckIcon
            strokeWidth={3}
            className={cn(
              "size-3.5 transition-[stroke-dashoffset,opacity] duration-300 [stroke-dasharray:24] motion-reduce:transition-none",
              isDone ? "[stroke-dashoffset:0]" : "opacity-0 [stroke-dashoffset:24]",
            )}
          />
        </span>
        {!isLast && (
          <span className="relative my-1.5 w-0.5 flex-1 overflow-hidden rounded-full bg-foreground/8">
            <span
              className={cn(
                "absolute inset-0 origin-top bg-foreground transition-transform duration-500 ease-out motion-reduce:transition-none",
                !isDone && "scale-y-0",
              )}
            />
          </span>
        )}
      </span>
      <span className={cn("min-w-0", !isLast && "pb-5", className)}>
        <span
          className={cn(
            "block font-medium wrap-anywhere transition-colors duration-200 motion-reduce:transition-none",
            state === "open" && "text-muted-foreground",
          )}
        >
          {/* An address keeps its own direction. */}
          <bdi>
            <RollingNumber>{title}</RollingNumber>
          </bdi>
          {isDone && <span className="sr-only">{` ${done}`}</span>}
        </span>
        <RollingNumber className="mt-0.5 block text-pretty text-muted-foreground">{text}</RollingNumber>
      </span>
    </li>
  )
}
