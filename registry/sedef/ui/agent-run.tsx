"use client"

import * as React from "react"
import { Collapsible } from "@base-ui/react/collapsible"
import { cn } from "cn"

import {
  CheckIcon,
  ChevronDownIcon,
  GripIcon,
  MinusIcon,
  PauseIcon,
  PlayIcon,
  StopIcon,
  TriangleAlertIcon,
  UserIcon,
  XIcon,
} from "@/registry/sedef/lib/icons"
import { followPlate, smoothText, still } from "@/registry/sedef/lib/motion"
import { useReorder } from "@/registry/sedef/lib/reorder"
import { Button } from "@/registry/sedef/ui/button"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

/** How far one step is. */
type AgentStepState = "planned" | "working" | "waiting" | "done" | "skipped" | "failed"
/** How far the whole work is. */
type AgentRunState = "working" | "waiting" | "paused" | "done" | "failed"

/** One step of the work. */
interface AgentStep {
  id: string
  title: string
  state: AgentStepState
  /** What it does at this moment, why it waits or what went wrong. Shown while the step is at work, waits or has failed. */
  note?: React.ReactNode
  /** How far it is, when it goes through a known number of things. */
  progress?: { done: number; total: number }
  /** What came out of it, in a few words. Before it begins, what is known about it, such as an amount. */
  result?: string
  /** What a person sees when they open a step that is over. */
  detail?: React.ReactNode
  /** What people told the agent while it was at this step. */
  messages?: { id: string; text: string }[]
  /** Buttons that answer it, while it waits or after it has failed. */
  actions?: React.ReactNode
  /** The plan needs it here. It cannot be moved or taken out. */
  fixed?: boolean
}

interface AgentRunLabels {
  /** Needed with onPause. */
  pause?: string
  resume?: string
  /** Needed with onStop. */
  stop?: string
  /** Names the handle of a step that has not begun. */
  move: (title: string) => string
  /** Says how the handle works, such as "Drag it, or press the up and down arrow keys". */
  moveHelp: string
  /** Read out after a move. The position counts from 1, over all steps. */
  moved: (title: string, position: number) => string
  remove: (title: string) => string
  progress: (done: number, total: number) => string
  /** Read out with each step. */
  states: Record<AgentStepState, string>
  /** Read out before what a person said, such as "You". */
  person: string
}

interface AgentRunProps extends Omit<React.ComponentProps<"section">, "children"> {
  /** Names the run for screen readers. */
  label: string
  steps: AgentStep[]
  state: AgentRunState
  /** Says the state in words. Screen readers hear it when it changes. */
  stateLabel: string
  /** How long it has worked, such as "0:42". Leave out the time it was paused or waited. */
  time?: React.ReactNode
  labels: AgentRunLabels
  /** Holds it for a while. It needs onResume, too. An agent at work needs this, onStop, or both. */
  onPause?: () => void
  onResume?: () => void
  /** Ends it, for work that cannot be held in the middle. It needs labels.stop. */
  onStop?: () => void
  /** Gets the ids of all steps in their new order. Without it, steps stay where they are. */
  onOrderChange?: (ids: string[]) => void
  /** Without it, steps cannot be taken out. */
  onRemove?: (id: string) => void
}

/** How long a step takes to leave. */
const leave = 250
const isOver = (state: AgentStepState) => state === "done" || state === "skipped" || state === "failed"
const isNow = (state: AgentStepState) => state === "working" || state === "waiting"
/** Everything under the title of a step begins where the title does. */
const under = "ps-[calc(var(--space-inset)*0.75+var(--mark-size)+var(--space-item))] pe-[calc(var(--space-inset)*0.75)]"
/** The corner of a step runs parallel to that of the bed. */
const corner = "rounded-[max(0px,calc(var(--radius)*1.5-var(--plate-inset)))]"

/** Steps that are gone stay for a moment, where they were, to leave smoothly. */
function useLeaving(steps: AgentStep[]) {
  const [before, setBefore] = React.useState(steps)
  const [gone, setGone] = React.useState<{ step: AgentStep; after?: string }[]>([])
  if (before !== steps) {
    setBefore(steps)
    const has = new Set(steps.map(({ id }) => id))
    const left = before.flatMap((step, index) => (has.has(step.id) ? [] : [{ step, after: before[index - 1]?.id }]))
    if (left.length || gone.length) setGone([...gone.filter(({ step }) => !has.has(step.id)), ...left])
  }
  React.useEffect(() => {
    if (!gone.length) return
    const timer = setTimeout(() => setGone([]), still() ? 0 : leave)
    return () => clearTimeout(timer)
  }, [gone])
  const rows: { step: AgentStep; isLeaving: boolean }[] = steps.map((step) => ({ step, isLeaving: false }))
  for (const { step, after } of gone)
    rows.splice(rows.findIndex((row) => row.step.id === after) + 1, 0, { step, isLeaving: true })
  return rows
}

/** What an agent does, step by step. The plate lies on the step it is at. What comes after can still be changed. */
function AgentRun({
  className,
  label,
  steps,
  state,
  stateLabel,
  time,
  labels,
  onPause,
  onResume,
  onStop,
  onOrderChange,
  onRemove,
  ...props
}: AgentRunProps) {
  const list = React.useRef<HTMLOListElement>(null)
  const help = React.useId()
  const [said, setSaid] = React.useState("")
  const focus = React.useRef<string>(undefined)
  const rows = useLeaving(steps)
  const row = (id: string) => list.current?.querySelector<HTMLElement>(`:scope > [data-step="${CSS.escape(id)}"]`)
  const free = steps.filter((step) => step.state === "planned" && !step.fixed)
  const ids = free.map(({ id }) => id)

  const move = (id: string, target: string) => {
    const order = steps.map((step) => step.id)
    const [from, to] = [order.indexOf(id), order.indexOf(target)]
    if (from < 0 || to < 0 || from === to) return
    order.splice(to, 0, ...order.splice(from, 1))
    setSaid(labels.moved(steps[from]!.title, to + 1))
    onOrderChange?.(order)
  }
  // Only a new order slides. Rows also change places as others grow, and that has its own motion.
  const known = React.useRef(ids)
  const both = known.current.filter((id) => ids.includes(id))
  const isNewOrder = ids.filter((id) => both.includes(id)).some((id, index) => id !== both[index])
  const reorder = useReorder({
    ids,
    axis: "y",
    layout: isNewOrder ? ids.join("\n") : null,
    parts: (id) => {
      const element = row(id)
      return element ? [element] : []
    },
    onMove: move,
  })
  // Read here, because only now they are still where they were.
  if (isNewOrder) reorder.remember()
  React.useLayoutEffect(() => {
    // A step has begun or is gone. What is dragged may be that one, and the others have moved.
    if (!isNewOrder && known.current.join("\n") !== ids.join("\n")) reorder.cancel()
    known.current = ids
  })
  // Moving an element in the document takes the focus from it.
  React.useLayoutEffect(() => {
    if (focus.current === undefined) return
    row(focus.current)?.querySelector<HTMLElement>("[data-slot=agent-step-handle]")?.focus()
    focus.current = undefined
  })
  const canPause = state === "working" || state === "paused"
  const canStop = canPause || state === "waiting"
  /** What is drawn in an icon is half as wide as the icon, and it ends where the results of the steps do. */
  const last = "-me-[calc((var(--control-height-sm)-var(--icon-size)/2)/2)]"
  const button = "transition motion-reduce:transition-none"

  return (
    <section
      data-slot="agent-run"
      data-state={state}
      aria-label={label}
      className={cn("group/run flex w-full min-w-0 flex-col gap-(--space-item) text-sm", className)}
      {...props}
    >
      {/* Begins where the marks of the steps do, and ends where their results do. */}
      <div className="flex min-h-(--control-height-sm) min-w-0 items-center gap-(--space-item) px-[calc(var(--plate-inset)+var(--space-inset)*0.75)] text-muted-foreground">
        <p
          ref={smoothText}
          role="status"
          className="min-w-0 transition-colors duration-200 wrap-anywhere group-data-[state=failed]/run:text-destructive group-data-[state=waiting]/run:font-medium group-data-[state=waiting]/run:text-foreground motion-reduce:transition-none"
        >
          {stateLabel}
        </p>
        {time !== undefined && <RollingNumber>{time}</RollingNumber>}
        <span className="ms-auto flex">
          {onPause && (
            <Button
              variant="ghost"
              size="icon-sm"
              inert={!canPause}
              className={cn(button, !onStop && last, !canPause && "opacity-0")}
              aria-label={state === "paused" ? labels.resume : labels.pause}
              onClick={state === "paused" ? onResume : onPause}
            >
              <span className="grid *:[grid-area:1/1] *:transition *:duration-200 motion-reduce:*:transition-none">
                <PauseIcon className={state === "paused" ? "scale-50 opacity-0" : ""} />
                <PlayIcon className={state === "paused" ? "" : "scale-50 opacity-0"} />
              </span>
            </Button>
          )}
          {onStop && (
            <Button
              variant="ghost"
              size="icon-sm"
              inert={!canStop}
              className={cn(button, last, !canStop && "opacity-0")}
              aria-label={labels.stop}
              onClick={onStop}
            >
              <StopIcon />
            </Button>
          )}
        </span>
      </div>
      <span hidden id={help}>
        {labels.moveHelp}
      </span>
      <span role="status" className="sr-only">
        {said}
      </span>
      <div className="relative isolate rounded-2xl bg-bed p-(--plate-inset)">
        <span
          ref={followPlate}
          aria-hidden="true"
          data-under="[data-now]"
          className={cn(
            "absolute inset-x-(--plate-inset) -z-2 bg-plate opacity-0 shadow-raised transition-opacity duration-200 data-on:opacity-100 motion-reduce:transition-none",
            corner,
          )}
        />
        <ol ref={list}>
          {rows.map(({ step, isLeaving }) => (
            <Step
              key={step.id}
              step={step}
              isLeaving={isLeaving}
              isMoving={state === "working"}
              labels={labels}
              help={help}
              onDrag={onOrderChange && ids.includes(step.id) ? (event) => reorder.start(event, step.id) : undefined}
              onStep={(by) => {
                const target = ids[ids.indexOf(step.id) + by]
                if (!target) return
                focus.current = step.id
                move(step.id, target)
              }}
              onRemove={
                onRemove && ids.includes(step.id)
                  ? () => {
                      const place = ids.indexOf(step.id)
                      const next = ids[place + 1] ?? ids[place - 1]
                      ;(next === undefined
                        ? undefined
                        : row(next)?.querySelector<HTMLElement>("[data-slot=agent-step-remove]")
                      )?.focus()
                      onRemove(step.id)
                    }
                  : undefined
              }
            />
          ))}
        </ol>
      </div>
    </section>
  )
}

/** Opens and closes with what is in it, which stays until it is closed. */
function Fold({ children, className }: { children: React.ReactNode; className?: string }) {
  const [kept, setKept] = React.useState(children)
  const open = children !== undefined && children !== null && children !== false
  if (open && kept !== children) setKept(children)
  return (
    <div
      inert={!open}
      className={cn(
        "grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-250 ease-out motion-reduce:transition-none",
        open && "grid-rows-[1fr] opacity-100",
      )}
    >
      <div className="min-h-0 overflow-clip">
        <div className={className}>{kept}</div>
      </div>
    </div>
  )
}

interface StepProps {
  step: AgentStep
  isLeaving: boolean
  /** Whether the light runs. */
  isMoving: boolean
  labels: AgentRunLabels
  help: string
  onDrag?: (event: React.PointerEvent<HTMLElement>) => void
  onStep: (by: number) => void
  onRemove?: () => void
}

function Step({ step, isLeaving, isMoving, labels, help, onDrag, onStep, onRemove }: StepProps) {
  const { title, state, note, progress, result, detail, messages = [], actions } = step
  const id = React.useId()
  const now = isNow(state)
  const canOpen = isOver(state) && !!detail
  const mark = "absolute size-(--icon-size) scale-50 opacity-0 transition duration-200 motion-reduce:transition-none"
  const part = !isOver(state) && progress ? Math.min(1, progress.done / Math.max(1, progress.total)) : 1
  return (
    <Collapsible.Root
      render={<li />}
      data-slot="agent-step"
      data-step={step.id}
      data-state={state}
      data-now={now ? "" : undefined}
      data-leaving={isLeaving ? "" : undefined}
      inert={isLeaving}
      aria-current={now ? "step" : undefined}
      className={cn(
        "group/step relative grid scroll-my-(--space-inset) grid-rows-[1fr] transition-[grid-template-rows,opacity,background-color,box-shadow] duration-250 ease-out data-dragging:z-1 data-dragging:bg-plate data-dragging:shadow-raised data-leaving:grid-rows-[0fr] data-leaving:opacity-0 motion-reduce:transition-none starting:grid-rows-[0fr] starting:opacity-0",
        corner,
      )}
    >
      {/* The light reaches as far as the work has. */}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 -z-1 overflow-hidden opacity-0 transition-opacity duration-300 motion-reduce:transition-none",
          corner,
          state === "working" && "opacity-100",
        )}
      >
        <span
          data-busy={state === "working" && isMoving ? "" : undefined}
          style={{ width: `${part * 100}%` }}
          className="nacre-wait absolute inset-y-0 start-0 bg-foreground/4 transition-[width] duration-200 ease-linear [--nacre:calc(var(--nacre-on-plate)*0.6)] motion-reduce:transition-none"
        />
      </span>
      <div className="min-h-0 min-w-0 overflow-clip">
        <div
          onPointerDown={
            onDrag &&
            ((event) => {
              if (!(event.target as Element).closest("[data-slot=agent-step-remove]")) onDrag(event)
            })
          }
          className={cn(
            "relative flex min-h-(--row-height) min-w-0 items-center gap-(--space-item) px-[calc(var(--space-inset)*0.75)] py-[calc(var(--space-item)*0.75)]",
            corner,
            onDrag && "cursor-grab touch-pan-y select-none",
            canOpen && "transition-colors hover:bg-foreground/4 motion-reduce:transition-none",
          )}
        >
          <span className="relative grid size-(--mark-size) shrink-0 place-items-center text-muted-foreground">
            <CheckIcon className={cn(mark, state === "done" && "scale-100 opacity-100")} />
            <MinusIcon className={cn(mark, state === "skipped" && "scale-100 opacity-100")} />
            <TriangleAlertIcon
              className={cn(mark, "text-destructive", state === "failed" && "scale-100 opacity-100")}
            />
            <span
              className={cn(
                "absolute size-2 scale-0 rounded-full bg-foreground transition duration-200 motion-reduce:transition-none",
                now && "scale-100",
              )}
            />
            <span
              className={cn(
                "absolute size-1.5 scale-0 rounded-full bg-foreground/25 transition duration-200 motion-reduce:transition-none",
                state === "planned" && "scale-100",
                onDrag && "group-focus-within/step:opacity-0 group-hover/step:opacity-0 pointer-coarse:opacity-0",
              )}
            />
            {onDrag && (
              <button
                type="button"
                data-slot="agent-step-handle"
                aria-label={labels.move(title)}
                aria-describedby={help}
                onKeyDown={(event) => {
                  const by = event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0
                  if (!by) return
                  event.preventDefault()
                  onStep(by)
                }}
                className="absolute grid size-6 cursor-grab touch-none place-items-center rounded-md opacity-0 transition outline-hidden group-hover/step:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset motion-reduce:transition-none pointer-coarse:opacity-100"
              >
                <GripIcon className="size-(--icon-size)" />
              </button>
            )}
          </span>
          <span
            className={cn(
              "min-w-0 transition-colors duration-200 wrap-anywhere motion-reduce:transition-none",
              now && "font-medium",
              state === "planned" && "text-muted-foreground",
            )}
          >
            <span id={id}>{title}</span>
            <span className="sr-only">, {labels.states[state]}</span>
          </span>
          <span
            className={cn(
              "ms-auto flex max-w-[45%] min-w-0 shrink-0 items-center gap-1 ps-2 text-end transition-colors duration-200 motion-reduce:transition-none",
              now ? "text-foreground/80" : "text-muted-foreground",
            )}
          >
            <RollingNumber>{now && progress ? labels.progress(progress.done, progress.total) : result}</RollingNumber>
            {canOpen && (
              <ChevronDownIcon className="size-(--icon-size) shrink-0 transition-transform duration-200 group-data-open/step:rotate-180 motion-reduce:transition-none" />
            )}
            {onRemove && (
              <Button
                data-slot="agent-step-remove"
                variant="ghost"
                size="icon-sm"
                aria-label={labels.remove(title)}
                onClick={onRemove}
                className="-my-1.5 -me-1.5 size-6 rounded-md opacity-0 transition group-hover/step:opacity-100 focus-visible:opacity-100 motion-reduce:transition-none pointer-coarse:opacity-100"
              >
                <XIcon />
              </Button>
            )}
          </span>
          {canOpen && (
            <Collapsible.Trigger
              data-slot="agent-step-trigger"
              aria-labelledby={id}
              className={cn(
                "absolute inset-0 cursor-default transition outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset motion-reduce:transition-none",
                corner,
              )}
            />
          )}
        </div>
        <Collapsible.Panel className="h-(--collapsible-panel-height) overflow-hidden transition-[height,opacity] duration-200 ease-out data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0 motion-reduce:transition-none">
          <div
            data-slot="agent-step-detail"
            className={cn(under, "pt-0.5 pb-(--space-item) wrap-anywhere text-muted-foreground")}
          >
            {canOpen && detail}
          </div>
        </Collapsible.Panel>
        <Fold className={cn(under, "pb-(--space-item)")}>
          {(now || state === "failed") && note !== undefined && (
            <p
              ref={smoothText}
              data-slot="agent-step-note"
              className={cn("wrap-anywhere text-foreground/80", state === "failed" && "text-destructive")}
            >
              {note}
            </p>
          )}
        </Fold>
        <Fold className={cn(under, "pt-0.5 pb-[calc(var(--space-item)*1.25)]")}>
          {(state === "waiting" || state === "failed") && actions ? (
            <div data-slot="agent-step-actions" className="flex flex-wrap gap-(--space-item)">
              {actions}
            </div>
          ) : undefined}
        </Fold>
        {messages.map(({ id, text }) => (
          <div
            key={id}
            data-slot="agent-step-message"
            className="grid grid-rows-[1fr] transition-[grid-template-rows,opacity] duration-250 ease-out motion-reduce:transition-none starting:grid-rows-[0fr] starting:opacity-0"
          >
            <p className={cn("min-h-0 overflow-clip", under)}>
              <span className="flex items-start gap-1.5 pb-(--space-item) wrap-anywhere">
                <UserIcon className="mt-0.5 size-(--icon-size) shrink-0 text-muted-foreground" />
                <span className="min-w-0">
                  <span className="sr-only">{labels.person}: </span>
                  {text}
                </span>
              </span>
            </p>
          </div>
        ))}
      </div>
    </Collapsible.Root>
  )
}

export { AgentRun, type AgentRunLabels, type AgentRunState, type AgentStep, type AgentStepState }
