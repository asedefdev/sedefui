"use client"

import * as React from "react"
import { Button } from "@/registry/sedef/ui/button"
import { Progress, type ProgressLabels } from "@/registry/sedef/ui/progress"

export const progressLabels: ProgressLabels = {
  count: (done, total) => (total ? `${done} of ${total} invoices` : `${done} invoices so far`),
  waiting: (total) => `${total} invoices`,
  failed: (failed) => `${failed} could not be read`,
}
const total = 12400
const step = 137

/** The invoices of a year are being read. Pause it, or wait for the end. */
export function ProgressExample() {
  const [done, setDone] = React.useState(3100)
  const [isOn, setOn] = React.useState(true)
  const isDone = done >= total
  React.useEffect(() => {
    if (!isOn || isDone) return
    const timer = setInterval(() => setDone((old) => Math.min(total, old + step)), 700)
    return () => clearInterval(timer)
  }, [isOn, isDone])
  const failed = Math.floor(done / 290)
  return (
    <div className="flex w-full max-w-lg flex-col items-start gap-(--space-section) rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <Progress
        className="w-full"
        label="Reading invoices"
        done={done}
        total={total}
        failed={failed}
        state={isDone ? "done" : isOn ? "running" : "paused"}
        note={
          isDone
            ? `The end is reached. ${failed} invoices wait for you.`
            : isOn
              ? `About ${Math.ceil(((total - done) / step) * 0.7)} seconds left. You can close this page.`
              : "Stopped. What was read stays."
        }
        locale="en-GB"
        labels={progressLabels}
      />
      <Button variant="outline" className="min-w-[min(7rem,60vw)]" onClick={() => (isDone ? setDone(0) : setOn(!isOn))}>
        {isDone ? "Read again" : isOn ? "Pause" : "Go on"}
      </Button>
    </div>
  )
}
