"use client"

import * as React from "react"
import {
  findTroubles,
  WorkPlan,
  type WorkPlanDoer,
  type WorkPlanLabels,
  type WorkPlanStep,
} from "@/registry/sedef/ui/work-plan"
import { plural } from "./numbers"

const doers: WorkPlanDoer[] = [
  { id: "you", name: "You" },
  { id: "deniz", name: "Deniz Kaya" },
  { id: "ledger", name: "Ledger", agent: "sea" },
  { id: "quill", name: "Quill", agent: "sunset" },
]
const minutes: Record<string, number> = { read: 3, match: 4, look: 15, bank: 1, sign: 5, tell: 2 }
const minutesOf = (step: WorkPlanStep) => minutes[step.id] ?? 2
const start: WorkPlanStep[] = [
  { id: "read", title: "Read the open invoices", note: "214 of them, due by 31 December", doer: "ledger" },
  { id: "match", title: "Match them with arrivals", note: "From the goods-in book", doer: "ledger", needs: ["read"] },
  { id: "look", title: "Look at the mismatches", note: "Usually about ten", doer: "you", needs: ["match"] },
  { id: "bank", title: "Write the payment file", note: "For account 4410", doer: "ledger", needs: ["match"] },
  { id: "sign", title: "Sign the payment file", note: "Two people have to", doer: "deniz", needs: ["bank"] },
  { id: "tell", title: "Tell the suppliers", note: "One e-mail for each", doer: "quill", needs: ["sign"] },
].map((step) => ({ ...step, time: `${minutes[step.id]} min` }))

export const labels: WorkPlanLabels = {
  move: (step) => `Move ${step}. The arrow keys move it.`,
  takeOut: (step) => `Take ${step} out`,
  putBack: (step) => `Do ${step} after all`,
  doer: (step, doer) => `${step} is done by ${doer}. Press to change.`,
  trouble: (needed, why) => (why === "out" ? `Needs “${needed}”, which is out` : `Needs “${needed}” first`),
  out: "Will not be done",
  add: "Add a step of your own",
  start: "Start",
  stop: "Stop and change",
}

/** Take the second step out and see what cannot work without it. Move a step by its number, or write one of your own. */
export function WorkPlanExample() {
  const [steps, setSteps] = React.useState(start)
  const [isOn, setOn] = React.useState(false)
  const real = steps.filter((one) => !one.out)
  const waits = real.filter((one) => !doers.find(({ id }) => id === one.doer)?.agent).length
  const troubles = findTroubles(steps).length
  const first = real[0]
  return (
    <div className="w-full max-w-3xl rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <WorkPlan
        title="Get the December payments ready"
        status={isOn ? "It has begun" : "Nothing has been done yet"}
        steps={steps}
        onStepsChange={setSteps}
        doers={doers}
        onAdd={(title) =>
          setSteps((old) => [
            ...old,
            { id: `own ${old.length}`, title, note: "You added it", doer: "you", time: "2 min" },
          ])
        }
        at={isOn ? first?.id : undefined}
        summary={
          isOn
            ? `${first?.doer === "you" ? "It waits for you" : `${doers.find(({ id }) => id === first?.doer)?.name} is at step 1`}. What is out stays out.`
            : `${plural(real.length, "step")}, about ${plural(
                real.reduce((sum, one) => sum + minutesOf(one), 0),
                "minute",
              )}. ${waits ? `${waits} of them ${waits === 1 ? "waits" : "wait"} for a person.` : "None waits for a person."}`
        }
        note={
          isOn
            ? "It comes back when it needs you"
            : troubles
              ? `${plural(troubles, "step")} cannot work like this`
              : "Every step has what it needs"
        }
        onStart={() => setOn(true)}
        onStop={() => setOn(false)}
        locale="en-GB"
        labels={labels}
      />
    </div>
  )
}
