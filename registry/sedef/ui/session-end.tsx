"use client"

import * as React from "react"
import { cn } from "cn"

import { lettersOf } from "@/registry/sedef/lib/names"
import { useNow } from "@/registry/sedef/lib/use-now"
import { useOnce } from "@/registry/sedef/lib/use-once"
import { Avatar, AvatarFallback } from "@/registry/sedef/ui/avatar"
import { Button } from "@/registry/sedef/ui/button"
import { TimeLeft } from "@/registry/sedef/ui/time-left"

interface SessionEndLabels {
  /** Follows the time that is left, such as "until you are signed out. What you wrote stays." */
  soon: string
  /** Keeps the session, such as "I am here". */
  stay: string
  /** Such as "The session has ended". */
  over: string
  /** What became of the work, such as "Your 28 words are kept on this computer." Say it only when it is true. */
  kept: string
  /** Such as "Go on as Lena Vogt". */
  back: string
}
interface SessionEndProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** What is being worked on. It stays in the page all the time. */
  children: React.ReactNode
  /** Stands under the work while the end is not near, such as how much is written and not saved. */
  footer?: React.ReactNode
  /** The instant at which the session ends, such as "2027-01-12T17:00:00Z". Without it, nothing is said. */
  end?: Date | string | number
  /** So many seconds before the end it is said. */
  soon?: number
  /** Asks the server for more time, or signs the person in again. Then give a later end. The button waits for the promise. */
  onKeep: () => void | Promise<void>
  /** The time is up. Sign out on the server, which must not wait for this. */
  onEnd?: () => void
  /** The person who is signed in. */
  name: string
  locale: string
  labels: SessionEndLabels
}

const fade = "transition-opacity duration-300 motion-reduce:transition-none"

/** The end of a session. It is announced under the work, what was written stays, and it goes on at the same letter. */
function SessionEnd({
  children,
  footer,
  end,
  soon = 60,
  onKeep,
  onEnd,
  name,
  locale,
  labels,
  className,
  ...props
}: SessionEndProps) {
  const root = React.useRef<HTMLDivElement>(null)
  const back = React.useRef<HTMLButtonElement>(null)
  /** Where somebody was in the work, and what was marked there. */
  const place = React.useRef<{ field: HTMLElement; range?: Range }>(undefined)
  const title = React.useId()
  const [isKeeping, run] = useOnce()
  const now = useNow(end === undefined ? undefined : 1000)
  const until = end === undefined ? undefined : new Date(end).getTime()
  const left = until === undefined || now === undefined ? Infinity : (until - now) / 1000
  const state = left <= 0 ? "over" : left <= soon ? "soon" : "far"
  const isOver = state === "over"

  const tell = React.useRef(onEnd)
  React.useEffect(() => {
    tell.current = onEnd
  })
  const goOn = () => {
    const { field, range } = place.current ?? {}
    if (!field?.isConnected) return
    // A field knows its place by itself. Text that is written into the page does not.
    field.focus({ preventScroll: true })
    if (range && field.isContentEditable) {
      const selection = getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
    }
  }
  const was = React.useRef(state)
  React.useLayoutEffect(() => {
    const before = was.current
    was.current = state
    if (before === state) return
    const active = document.activeElement
    const isHere = !active || active === document.body || !!root.current?.contains(active)
    if (isOver) {
      if (isHere) back.current?.focus({ preventScroll: true })
      tell.current?.()
    } else if (state === "far" && isHere) goOn()
  }, [state, isOver])

  return (
    <div
      ref={root}
      data-slot="session-end"
      data-state={state}
      className={cn("flex min-w-0 flex-col gap-(--space-stack) text-sm", className)}
      {...props}
    >
      <div className="relative grid *:[grid-area:1/1]">
        <div
          inert={isOver}
          onBlur={(event) => {
            const field = event.target as HTMLElement
            const selection = getSelection()
            place.current = {
              field,
              range:
                field.isContentEditable && selection?.rangeCount ? selection.getRangeAt(0).cloneRange() : undefined,
            }
          }}
          className={cn(
            "min-w-0 transition-[filter,opacity] duration-500 motion-reduce:transition-none",
            isOver && "opacity-35 blur-[6px] select-none",
          )}
        >
          {children}
        </div>
        <div
          role="dialog"
          aria-labelledby={title}
          inert={!isOver}
          className={cn(
            "z-1 flex max-w-full flex-col items-center gap-3 self-center justify-self-center p-(--space-item) text-center transition duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
            !isOver && "translate-y-2 opacity-0",
          )}
        >
          <Avatar>
            <AvatarFallback>{lettersOf(name)}</AvatarFallback>
          </Avatar>
          <div>
            <p id={title} className="text-lg font-medium tracking-tight text-pretty">
              {labels.over}
            </p>
            <p className="text-pretty text-muted-foreground">{labels.kept}</p>
          </div>
          <Button ref={back} pending={isKeeping && isOver} onClick={() => void run(async () => onKeep())}>
            {labels.back}
          </Button>
        </div>
      </div>
      <div className="grid min-h-(--control-height) items-center *:[grid-area:1/1]">
        <div inert={state !== "far"} className={cn("min-w-0", fade, state !== "far" && "opacity-0")}>
          {footer}
        </div>
        <div
          inert={state !== "soon"}
          className={cn(
            "flex min-w-0 flex-wrap items-center justify-between gap-3",
            fade,
            state !== "soon" && "opacity-0",
          )}
        >
          {until !== undefined && state !== "far" && (
            <TimeLeft
              variant="line"
              start={until - soon * 1000}
              end={until}
              soon={soon}
              locale={locale}
              labels={{ left: labels.soon, soon: labels.soon, over: labels.over }}
              className="min-w-0 flex-1 basis-56 text-sm"
            />
          )}
          <Button
            pending={isKeeping && !isOver}
            onClick={() => void run(async () => onKeep())}
            className="ms-auto min-w-[min(7rem,60vw)]"
          >
            {labels.stay}
          </Button>
        </div>
      </div>
    </div>
  )
}

export { SessionEnd, type SessionEndLabels, type SessionEndProps }
