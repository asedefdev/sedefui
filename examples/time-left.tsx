"use client"

import * as React from "react"
import { Button } from "@/registry/sedef/ui/button"
import { TimeLeft } from "@/registry/sedef/ui/time-left"

const hour = 36e5

export function TimeLeftExample() {
  const [since] = React.useState(() => Date.now())
  const [until, setUntil] = React.useState(since + 2 * hour)
  const [access, setAccess] = React.useState(since + 312e3)
  return (
    <div className="flex w-full max-w-80 flex-col gap-(--space-section)">
      <TimeLeft
        start={since - 6 * hour}
        end={until}
        locale="en-GB"
        labels={{ left: "left", soon: "left, answer soon", over: "Time is up" }}
        after="No answer came. The agent waits, and has paid nothing."
        action={
          <Button size="sm" variant="secondary" onClick={() => setUntil(until + hour / 2)}>
            Add 30 min
          </Button>
        }
      >
        Without an answer, the agent waits and pays nothing.
      </TimeLeft>
      <TimeLeft
        variant="line"
        start={access - hour / 4}
        end={access}
        locale="en-GB"
        labels={{ left: "of access left", soon: "of access left", over: "Access has ended" }}
        action={
          <Button size="sm" variant="ghost" onClick={() => setAccess(Date.now() + hour / 4)}>
            Extend
          </Button>
        }
      />
    </div>
  )
}
