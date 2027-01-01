"use client"

import * as React from "react"
import { cn } from "cn"

import { ChevronDownIcon, GripIcon, MinusIcon, PlusIcon, RotateCcwIcon } from "@/registry/sedef/lib/icons"
import { smoothText } from "@/registry/sedef/lib/motion"
import { lettersOf } from "@/registry/sedef/lib/names"
import { Plate, plateCorner } from "@/registry/sedef/lib/plate"
import { useReorder } from "@/registry/sedef/lib/reorder"
import { sayNumber } from "@/registry/sedef/lib/time"
import { Avatar, AvatarFallback, AvatarImage, type AvatarTone } from "@/registry/sedef/ui/avatar"
import { Button } from "@/registry/sedef/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/registry/sedef/ui/dropdown-menu"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

/** Who can do a step. */
interface WorkPlanDoer {
  id: string
  name: string
  /** The tone of an agent. Without it, it is a person. */
  agent?: AvatarTone
  /** The address of a picture. */
  image?: string
}
/** One step of the work. */
interface WorkPlanStep {
  id: string
  title: string
  /** What it is about, in a few words. */
  note?: string
  /** The id of who does it. */
  doer: string
  /** How long it takes, in words, such as "3 min". */
  time?: string
  /** The ids of the steps that it cannot do without. */
  needs?: string[]
  /** It was taken out, and is not done. It stays in its place, so that everybody sees it. */
  out?: boolean
}
/** A step that cannot work as the plan stands: what it needs was taken out, or comes later. */
interface WorkPlanTrouble {
  id: string
  /** The step that it needs. */
  needs: WorkPlanStep
  why: "out" | "later"
}
interface WorkPlanLabels {
  /** Names the handle of a step and says that the arrow keys move it. */
  move: (step: string) => string
  takeOut: (step: string) => string
  putBack: (step: string) => string
  /** Names the menu that gives a step to somebody else. */
  doer: (step: string, doer: string) => string
  /** Says why a step cannot work. */
  trouble: (needed: string, why: WorkPlanTrouble["why"]) => string
  /** Stands under a step that was taken out. */
  out: string
  /** Stands in the empty line at the end, such as "Add a step of your own". */
  add: string
  start: string
  stop: string
}
interface WorkPlanProps extends Omit<React.ComponentProps<"section">, "title" | "children"> {
  /** What was asked for. */
  title: React.ReactNode
  /** Where the plan is, such as "Nothing has been done yet". */
  status?: string
  steps: WorkPlanStep[]
  /** Called with all steps after one was moved, taken out, put back or given to somebody. */
  onStepsChange: (steps: WorkPlanStep[]) => void
  /** Everybody who can do a step. */
  doers: WorkPlanDoer[]
  /** The person wrote a step of their own. Without it, there is no line for one. */
  onAdd?: (title: string) => void
  /** The step that is at work. While there is one, nothing in the plan can be changed. */
  at?: string
  /** What follows from the plan as it stands, such as "6 steps, about 30 minutes". */
  summary: string
  /** A second line under it, such as how many steps cannot work. */
  note?: string
  onStart: () => void
  /** Stops the work, so that the plan can be changed. */
  onStop?: () => void
  /** While the app starts or stops it. */
  pending?: boolean
  /** How the numbers of the steps are written, such as "tr-TR". */
  locale: string
  labels: WorkPlanLabels
}

/** The steps that cannot work as the plan stands, in their order. */
function findTroubles(steps: WorkPlanStep[]): WorkPlanTrouble[] {
  const places = new Map(steps.map((one, index) => [one.id, index]))
  return steps.flatMap((one, index) => {
    if (one.out) return []
    const needed = (one.needs ?? []).flatMap((id) => {
      const place = places.get(id)
      return place === undefined ? [] : [{ step: steps[place]!, place }]
    })
    const out = needed.find(({ step }) => step.out)
    const bad = out ?? needed.find(({ place }) => place > index)
    return bad ? [{ id: one.id, needs: bad.step, why: out ? "out" : "later" } as const] : []
  })
}

function Doer({
  doer,
  busy,
  className,
  ...props
}: React.ComponentProps<"span"> & { doer: WorkPlanDoer; busy?: boolean }) {
  return (
    <span className={cn("inline-flex min-w-0 items-center gap-2", className)} {...props}>
      <Avatar aria-hidden="true" size="sm" kind={doer.agent ? "agent" : "person"} tone={doer.agent} busy={busy}>
        {doer.image && <AvatarImage src={doer.image} />}
        <AvatarFallback>{doer.agent ? [...doer.name][0] : lettersOf(doer.name)}</AvatarFallback>
      </Avatar>
      <span className="min-w-0 truncate">{doer.name}</span>
    </span>
  )
}

const round =
  "relative grid size-7 cursor-default place-items-center rounded-full text-muted-foreground transition duration-200 outline-hidden *:[grid-area:1/1] focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none pointer-coarse:after:absolute pointer-coarse:after:-inset-1.5"

/** What an agent is going to do, before it does it. A step that is taken out is not done, and a step that is added has somebody who does it. */
function WorkPlan({
  className,
  title,
  status,
  steps,
  onStepsChange,
  doers,
  onAdd,
  at,
  summary,
  note,
  onStart,
  onStop,
  pending,
  locale,
  labels,
  ...props
}: WorkPlanProps) {
  const id = React.useId()
  const list = React.useRef<HTMLOListElement>(null)
  const held = React.useRef<string>(undefined)
  const [draft, setDraft] = React.useState("")
  const isOn = at !== undefined
  const troubles = new Map(findTroubles(steps).map((one) => [one.id, one]))
  const real = steps.filter((one) => !one.out)
  const move = (from: number, to: number) => {
    if (from < 0 || to < 0 || to >= steps.length) return
    const all = [...steps]
    all.splice(to, 0, ...all.splice(from, 1))
    onStepsChange(all)
  }
  const placeOf = (step: string) => steps.findIndex((one) => one.id === step)
  const change = (step: string, part: Partial<WorkPlanStep>) =>
    onStepsChange(steps.map((one) => (one.id === step ? { ...one, ...part } : one)))
  const reorder = useReorder({
    ids: steps.map((one) => one.id),
    axis: "y",
    parts: (step) =>
      [...(list.current?.children ?? [])].filter(
        (one): one is HTMLElement => one instanceof HTMLElement && one.dataset.step === step,
      ),
    onMove: (step, target) => move(placeOf(step), placeOf(target)),
  })
  // The browser forgets the focus of a row that changes its place.
  React.useLayoutEffect(() => {
    if (!held.current) return
    const row = [...list.current!.children].find((one) => (one as HTMLElement).dataset.step === held.current)
    row?.querySelector<HTMLElement>("[data-grip]")?.focus()
    held.current = undefined
  })
  const add = () => {
    if (!draft.trim()) return
    onAdd?.(draft.trim())
    setDraft("")
  }
  return (
    <section
      data-slot="work-plan"
      aria-labelledby={id}
      className={cn("@container/plan flex min-w-0 flex-col gap-(--space-stack) text-sm", className)}
      {...props}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-3">
        <h3 id={id} className="text-lg font-medium tracking-tight text-pretty">
          {title}
        </h3>
        {status && (
          <span ref={smoothText} role="status" className="text-muted-foreground tabular-nums">
            {status}
          </span>
        )}
      </div>
      <div className="rounded-2xl bg-bed p-(--plate-inset)">
        <ol ref={list} className="relative isolate">
          <Plate under="[data-checked]" />
          {steps.map((one, index) => {
            const trouble = troubles.get(one.id)
            const doer = doers.find((who) => who.id === one.doer)
            const isNow = one.id === at
            return (
              <li
                key={one.id}
                data-step={one.id}
                data-out={one.out ? "" : undefined}
                data-checked={isNow ? "" : undefined}
                aria-current={isNow ? "step" : undefined}
                className={cn(
                  "group/step relative grid min-h-[calc(var(--row-height)+0.75rem)] grid-cols-[1.75rem_minmax(0,1fr)_auto_4.5rem_2rem] items-center gap-x-2 px-2 @lg/plan:pointer-coarse:grid-cols-[3.25rem_minmax(0,1fr)_auto_4.5rem_2rem] transition-[background-color,box-shadow,opacity] duration-200 data-dragging:z-1 data-dragging:bg-plate data-dragging:shadow-lifted motion-reduce:transition-none starting:opacity-0",
                  // On a phone the name comes first, then a line for what it is about or what is missing, then who does it and how long it takes.
                  "@max-lg/plan:grid-cols-[1.75rem_minmax(0,1fr)_2rem] @max-lg/plan:py-2",
                  plateCorner,
                )}
              >
                {/* A finger cannot hover, so the handle stands beside the number, and below it on a phone. */}
                <span className="grid min-h-7 w-7 place-items-center *:[grid-area:1/1] @max-lg/plan:row-span-3 @max-lg/plan:-mt-1 @max-lg/plan:self-start pointer-coarse:flex pointer-coarse:w-full pointer-coarse:justify-between pointer-coarse:@max-lg/plan:mt-0.5 pointer-coarse:@max-lg/plan:flex-col">
                  <span
                    className={cn(
                      "pointer-events-none text-muted-foreground transition-opacity duration-200 motion-reduce:transition-none",
                      "pointer-coarse:min-w-5 pointer-coarse:text-center",
                      !isOn &&
                        "group-focus-within/step:opacity-0 group-hover/step:opacity-0 pointer-coarse:opacity-100!",
                    )}
                  >
                    <RollingNumber>{one.out ? "–" : sayNumber(real.indexOf(one) + 1, locale)}</RollingNumber>
                  </span>
                  <button
                    type="button"
                    data-grip
                    disabled={isOn}
                    aria-label={labels.move(one.title)}
                    onPointerDown={(event) => reorder.start(event, one.id)}
                    onKeyDown={(event) => {
                      const by = { ArrowDown: 1, ArrowUp: -1 }[event.key]
                      if (!by) return
                      event.preventDefault()
                      held.current = one.id
                      move(index, index + by)
                    }}
                    className={cn(round, "touch-none", !isOn && "cursor-grab")}
                  >
                    <GripIcon
                      className={cn(
                        "size-(--icon-size) opacity-0 transition-opacity duration-200 motion-reduce:transition-none",
                        !isOn &&
                          "group-focus-within/step:opacity-100 group-hover/step:opacity-100 pointer-coarse:opacity-100",
                      )}
                    />
                  </button>
                </span>
                <span className="min-w-0 @max-lg/plan:contents">
                  <span
                    data-out={one.out ? "" : undefined}
                    className={cn(
                      "relative inline-block max-w-full truncate align-bottom font-medium transition-colors duration-200 motion-reduce:transition-none @max-lg/plan:justify-self-start @max-lg/plan:text-pretty @max-lg/plan:whitespace-normal @max-lg/plan:line-through @max-lg/plan:not-data-out:decoration-transparent",
                      one.out && "text-muted-foreground",
                    )}
                  >
                    {one.title}
                    {/* One line can be drawn through. Two lines are struck through by the text itself. */}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute inset-x-0 top-1/2 h-[0.08em] @max-lg/plan:hidden origin-left scale-x-0 bg-current transition-[scale] duration-250 ease-out motion-reduce:transition-none rtl:origin-right",
                        one.out && "scale-x-100",
                      )}
                    />
                  </span>
                  <span
                    ref={smoothText}
                    className={cn(
                      "block min-h-[1lh] truncate text-xs tabular-nums transition-colors duration-200 motion-reduce:transition-none @max-lg/plan:col-span-2 @max-lg/plan:col-start-2 @max-lg/plan:text-pretty @max-lg/plan:whitespace-normal",
                      // Room for a reason, so that nothing moves when there is one.
                      one.needs?.length && "@max-lg/plan:min-h-[2lh]",
                      trouble ? "text-warning" : "text-muted-foreground",
                    )}
                  >
                    {one.out ? labels.out : trouble ? labels.trouble(trouble.needs.title, trouble.why) : one.note}
                  </span>
                </span>
                <span
                  inert={one.out || isOn}
                  className={cn(
                    "min-w-0 transition-opacity duration-200 motion-reduce:transition-none @max-lg/plan:col-span-2 @max-lg/plan:col-start-2 @max-lg/plan:row-start-3 @max-lg/plan:pe-11",
                    one.out && "opacity-0",
                  )}
                >
                  <DropdownMenu>
                    <DropdownMenuTrigger className="relative -mx-2 flex h-(--control-height-sm) max-w-full cursor-default items-center gap-1 rounded-full px-2 transition-colors duration-200 outline-hidden hover:bg-foreground/6 focus-visible:ring-2 focus-visible:ring-ring data-popup-open:bg-foreground/6 motion-reduce:transition-none @lg/plan:w-40 @4xl/plan:w-56">
                      <span className="sr-only">{labels.doer(one.title, doer?.name ?? one.doer)}</span>
                      <Doer
                        aria-hidden="true"
                        key={one.doer}
                        doer={doer ?? { id: one.doer, name: one.doer }}
                        busy={isNow}
                        className="transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0"
                      />
                      <ChevronDownIcon
                        className={cn(
                          "ms-auto size-3.5 shrink-0 text-muted-foreground transition-opacity duration-200 motion-reduce:transition-none",
                          isOn && "opacity-0",
                        )}
                      />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {doers.map((who) => (
                        <DropdownMenuItem key={who.id} onClick={() => change(one.id, { doer: who.id })}>
                          <Doer doer={who} />
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </span>
                <span
                  ref={smoothText}
                  className={cn(
                    "truncate text-end text-muted-foreground tabular-nums @max-lg/plan:col-span-2 @max-lg/plan:col-start-2 @max-lg/plan:row-start-3 @max-lg/plan:justify-self-end @max-lg/plan:pe-2 @max-lg/plan:text-xs transition-opacity duration-200 motion-reduce:transition-none",
                    one.out && "@max-lg/plan:opacity-0",
                  )}
                >
                  {one.out ? "–" : one.time}
                </span>
                <button
                  type="button"
                  disabled={isOn}
                  aria-label={one.out ? labels.putBack(one.title) : labels.takeOut(one.title)}
                  onClick={() => change(one.id, { out: !one.out })}
                  className={cn(
                    round,
                    "transition-[background-color,color,opacity] duration-200 hover:bg-foreground/6 hover:text-foreground disabled:opacity-0 motion-reduce:transition-none @max-lg/plan:col-start-3 @max-lg/plan:row-start-1 @max-lg/plan:-mt-1 @max-lg/plan:self-start",
                  )}
                >
                  <MinusIcon
                    className={cn(
                      "size-(--icon-size) transition duration-200 motion-reduce:transition-none",
                      one.out && "scale-50 opacity-0",
                    )}
                  />
                  <RotateCcwIcon
                    className={cn(
                      "size-(--icon-size) transition duration-200 motion-reduce:transition-none",
                      !one.out && "scale-50 opacity-0",
                    )}
                  />
                </button>
              </li>
            )
          })}
        </ol>
        {onAdd && (
          <label
            className={cn(
              "grid min-h-(--row-height) grid-cols-[1.75rem_minmax(0,1fr)] items-center gap-x-2 px-2 @lg/plan:pointer-coarse:grid-cols-[3.25rem_minmax(0,1fr)] text-muted-foreground transition-opacity duration-200 motion-reduce:transition-none",
              isOn && "pointer-events-none opacity-0",
            )}
          >
            <PlusIcon className="mx-auto size-(--icon-size)" />
            <input
              aria-label={labels.add}
              placeholder={labels.add}
              disabled={isOn}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                // The Enter that ends a word in a Japanese keyboard, for example, does not add it yet.
                if (event.key === "Enter" && !event.nativeEvent.isComposing) {
                  event.preventDefault()
                  add()
                }
              }}
              onBlur={add}
              className="h-(--control-height) min-w-0 rounded-md bg-transparent font-medium text-foreground outline-hidden placeholder:font-normal placeholder:text-muted-foreground transition-shadow duration-200 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none pointer-coarse:text-base"
            />
          </label>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 ps-3">
        <p className="min-w-0 flex-1 basis-56">
          <span ref={smoothText} className="block tabular-nums">
            {summary}
          </span>
          <span
            ref={smoothText}
            className={cn(
              "block min-h-[1lh] text-xs tabular-nums transition-colors duration-200 motion-reduce:transition-none",
              troubles.size && !isOn ? "text-warning" : "text-muted-foreground",
            )}
          >
            {note}
          </span>
        </p>
        <Button
          variant={isOn ? "outline" : "default"}
          disabled={isOn ? !onStop : troubles.size > 0 || real.length === 0}
          pending={pending ?? false}
          onClick={isOn ? onStop : onStart}
          className="min-w-[min(8rem,60vw)]"
        >
          <span ref={smoothText}>{isOn ? labels.stop : labels.start}</span>
        </Button>
      </div>
    </section>
  )
}

export {
  findTroubles,
  WorkPlan,
  type WorkPlanDoer,
  type WorkPlanLabels,
  type WorkPlanProps,
  type WorkPlanStep,
  type WorkPlanTrouble,
}
