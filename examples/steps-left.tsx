"use client"

import * as React from "react"
import { Button } from "@/registry/sedef/ui/button"
import { type StepLeft, StepsLeft, type StepsLeftLabels } from "@/registry/sedef/ui/steps-left"

const steps: StepLeft[] = [
  { id: "company", name: "Company and tax number", minutes: 2, action: "Fill in" },
  { id: "bank", name: "Connect a bank account", minutes: 4, action: "Connect" },
  { id: "limit", name: "Say who may approve how much", minutes: 3, action: "Set limits" },
  {
    id: "sso",
    name: "Sign in with your company account",
    waits: "Omar Haddad has to allow it, asked yesterday",
    action: "Remind",
  },
  { id: "people", name: "Invite your team", minutes: 1, action: "Invite" },
]
const count = (many: number, one: string) => `${many} ${one}${many === 1 ? "" : "s"}`
const labels: StepsLeftLabels = {
  left: (steps, minutes) =>
    `${count(steps, "step")} left, ${minutes ? `about ${count(minutes, "minute")}` : "none of them yours"}`,
  ready: "Everything is ready",
  minutes: (minutes) => `${minutes} min`,
  done: "Done",
}

/** Do them in any order. Here a press on the button is enough, and Omar says yes a moment after he is reminded. */
export function StepsLeftExample() {
  const [done, setDone] = React.useState(["company"])
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <StepsLeft
        title="Before the first payment"
        steps={steps.map((one) => ({ ...one, isDone: done.includes(one.id) }))}
        onAction={async (id) => {
          await new Promise((resolve) => setTimeout(resolve, id === "sso" ? 1400 : 500))
          setDone((all) => [...all, id])
        }}
        labels={labels}
      />
      <Button variant="ghost" size="sm" className="self-end" onClick={() => setDone(["company"])}>
        Start over
      </Button>
    </div>
  )
}
