"use client"

import * as React from "react"
import { Button } from "@/registry/sedef/ui/button"
import { Stepper, StepperDescription, StepperItem, StepperTitle } from "@/registry/sedef/ui/stepper"

const steps = [
  ["Company", "Name, address and tax number"],
  ["Documents", "Trade register and signatures"],
  ["Approval", "Finance answers within a day"],
] as const

export function StepperExample() {
  const [current, setCurrent] = React.useState(1)
  return (
    <div className="flex w-full max-w-xl flex-col gap-(--space-section) rounded-2xl bg-card shadow-raised p-(--space-section)">
      <Stepper aria-label="Application" progress={`${Math.min(current + 1, steps.length)} of ${steps.length}`}>
        {steps.map(([title, about], index) =>
          index < current ? (
            <StepperItem key={title} state="done" stateLabel="Done" onSelect={() => setCurrent(index)}>
              <StepperTitle>{title}</StepperTitle>
              <StepperDescription>{about}</StepperDescription>
            </StepperItem>
          ) : (
            <StepperItem key={title} state={index === current ? "current" : "upcoming"}>
              <StepperTitle>{title}</StepperTitle>
              <StepperDescription>{about}</StepperDescription>
            </StepperItem>
          ),
        )}
      </Stepper>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={() => setCurrent(Math.max(current - 1, 0))}>
          Back
        </Button>
        <Button size="sm" onClick={() => setCurrent(Math.min(current + 1, steps.length))}>
          Next
        </Button>
      </div>
    </div>
  )
}
