"use client"

import * as React from "react"
import { RotateCcwIcon } from "@/registry/sedef/lib/icons"
import { AgentRun, type AgentRunLabels, type AgentRunState, type AgentStep } from "@/registry/sedef/ui/agent-run"
import { Button } from "@/registry/sedef/ui/button"

/** How long a step takes, in seconds, and what comes out of it. */
interface Plan {
  id: string
  title: string
  seconds: number
  result: string
  notes: string[]
  total?: number
  asks?: boolean
  detail: [string, string][]
}
const plan: Plan[] = [
  {
    id: "find",
    title: "Find overdue invoices",
    seconds: 2,
    result: "42 invoices",
    notes: ["Going through the invoice list"],
    detail: [
      ["Records read", "1,284"],
      ["Overdue", "42"],
    ],
  },
  {
    id: "read",
    title: "Read how they paid before",
    seconds: 5,
    total: 42,
    result: "38 good, 4 not",
    notes: ["Reading Pearl Bakery", "Reading Hopper Logistics", "Reading Lovelace Paper"],
    detail: [
      ["Always paid in time", "38"],
      ["Promised and did not pay", "4"],
    ],
  },
  {
    id: "send",
    title: "Send the reminders",
    seconds: 7,
    total: 38,
    result: "38 sent",
    notes: ["Writing to Pearl Bakery", "Writing to Hopper Logistics", "Writing to Turing Tools"],
    detail: [
      ["Kind reminder", "31"],
      ["Last notice", "7"],
    ],
  },
  {
    id: "offer",
    title: "Offer Marble House a discount",
    seconds: 2,
    result: "€740 offered",
    notes: ["Preparing the offer"],
    asks: true,
    detail: [
      ["Debt", "€7,400"],
      ["Discount", "10%"],
    ],
  },
  {
    id: "sum",
    title: "Write a summary",
    seconds: 3,
    result: "Ready",
    notes: ["Putting the results together"],
    detail: [["Length", "1 page"]],
  },
]
const words: Record<AgentRunState, string> = {
  working: "Working",
  waiting: "Waiting for you",
  paused: "Paused",
  done: "Done",
  failed: "Stopped by an error",
}
const labels: AgentRunLabels = {
  pause: "Pause",
  resume: "Resume",
  person: "You",
  move: (title) => `Move ${title}`,
  moveHelp: "Drag it, or press the up and down arrow keys.",
  moved: (title, position) => `${title} is now step ${position}.`,
  remove: (title) => `Remove ${title}`,
  progress: (done, total) => `${done} of ${total}`,
  states: {
    planned: "not started",
    working: "in progress",
    waiting: "waiting for you",
    done: "done",
    skipped: "skipped",
    failed: "failed",
  },
}
const start = {
  plan,
  over: {} as Record<string, "done" | "skipped">,
  part: 0,
  elapsed: 0,
  isPaused: false,
  isAllowed: false,
}
/** It asks when its preparation is over, and the amount is known. */
const asksAt = 0.6
const now = (run: typeof start) => run.plan.find(({ id }) => !run.over[id])
const waits = (run: typeof start) => !!now(run)?.asks && !run.isAllowed && run.part >= asksAt

function tick(run: typeof start) {
  const step = now(run)
  if (!step || run.isPaused || waits(run)) return run
  const part = run.part + 0.1 / step.seconds
  const next = { ...run, elapsed: run.elapsed + 0.1 }
  return part < 1 ? { ...next, part } : { ...next, part: 0, over: { ...run.over, [step.id]: "done" as const } }
}

/** A real app gets the steps from its agent. This one only counts. */
export function AgentRunExample() {
  const [run, setRun] = React.useState(start)
  const step = now(run)
  React.useEffect(() => {
    const timer = setInterval(() => setRun(tick), 100)
    return () => clearInterval(timer)
  }, [])
  const state: AgentRunState = !step ? "done" : waits(run) ? "waiting" : run.isPaused ? "paused" : "working"
  const steps = run.plan.map(({ id, title, result, total, notes, detail }): AgentStep => {
    const over = run.over[id]
    const isNow = id === step?.id
    return {
      id,
      title,
      state: over ?? (!isNow ? "planned" : state === "waiting" ? "waiting" : "working"),
      result: over === "done" ? result : over && "Skipped",
      progress: isNow && total ? { done: Math.floor(run.part * total), total } : undefined,
      note:
        isNow && state === "waiting"
          ? "This discount is €740. The agent may give up to €500 alone."
          : notes[Math.min(notes.length - 1, Math.floor(run.part * notes.length))],
      detail: over === "done" && (
        <dl className="grid grid-cols-[auto_1fr] gap-x-(--space-inset) gap-y-0.5">
          {detail.map(([term, text]) => (
            <React.Fragment key={term}>
              <dt>{term}</dt>
              <dd className="text-foreground tabular-nums">{text}</dd>
            </React.Fragment>
          ))}
        </dl>
      ),
      actions: (
        <>
          <Button size="sm" onClick={() => setRun({ ...run, isAllowed: true })}>
            Allow once
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setRun({ ...run, part: 0, over: { ...run.over, [id]: "skipped" } })}
          >
            Skip this step
          </Button>
        </>
      ),
    }
  })
  return (
    <div className="flex w-full max-w-lg flex-col gap-(--space-stack)">
      <div className="rounded-3xl bg-card p-(--space-inset) shadow-raised">
        <AgentRun
          label="Payment reminders"
          steps={steps}
          state={state}
          stateLabel={words[state]}
          labels={labels}
          time={`0:${String(Math.floor(run.elapsed)).padStart(2, "0")}`}
          onPause={() => setRun({ ...run, isPaused: true })}
          onResume={() => setRun({ ...run, isPaused: false })}
          onOrderChange={(ids) => setRun({ ...run, plan: ids.map((id) => run.plan.find((one) => one.id === id)!) })}
          onRemove={(id) => setRun({ ...run, plan: run.plan.filter((one) => one.id !== id) })}
        />
      </div>
      <Button variant="ghost" size="sm" className="self-center" onClick={() => setRun(start)}>
        <RotateCcwIcon />
        Start again
      </Button>
    </div>
  )
}
