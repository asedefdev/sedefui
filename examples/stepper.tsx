"use client"

import * as React from "react"
import { Button } from "@/registry/sedef/ui/button"
import { Stepper, StepperDescription, StepperItem, StepperTitle } from "@/registry/sedef/ui/stepper"

const steps = [
  ["Company", "Name, address and tax number"],
  ["Documents", "Trade register and signatures"],
  ["Approval", "Finance answers within a day"],
] as const

const log = `14:02 The start page is read
14:03 About us
14:05 Opening hours, 3 pictures
14:06 The menu, 41 dishes
14:09 Contact and the map
14:12 The colors of the old page are kept
14:13 The pictures are made smaller`

/** Above, a person goes from step to step. Below, work goes on by itself, and its log can be opened. */
export function StepperExample() {
  const [current, setCurrent] = React.useState(1)
  return (
    <div className="flex w-full max-w-xl flex-col gap-(--space-stack)">
      <div className="flex flex-col gap-(--space-section) rounded-2xl bg-card shadow-raised p-(--space-section)">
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
      <div className="rounded-2xl bg-card p-(--space-section) shadow-raised">
        <Stepper orientation="vertical" aria-label="Your website is prepared" progress="2 of 4">
          <StepperItem state="done" stateLabel="Done" time="4:12">
            <StepperTitle>Your pages are found</StepperTitle>
          </StepperItem>
          <StepperItem state="working" stateLabel="Going on" time="11:36" details={log} detailsLabel="Log">
            <StepperTitle>A copy is built</StepperTitle>
          </StepperItem>
          <StepperItem state="upcoming" time="about 5 min">
            <StepperTitle>Both are compared</StepperTitle>
          </StepperItem>
          <StepperItem state="upcoming" time="about 1 min">
            <StepperTitle>Everything is tried out on a phone</StepperTitle>
          </StepperItem>
        </Stepper>
      </div>
    </div>
  )
}
