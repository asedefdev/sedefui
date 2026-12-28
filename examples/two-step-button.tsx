"use client"

import * as React from "react"
import { TrashIcon } from "@/registry/sedef/lib/more-icons"
import { TwoStepButton } from "@/registry/sedef/ui/two-step-button"

export function TwoStepButtonExample() {
  const [isGone, setGone] = React.useState(false)
  return (
    <div className="flex w-full max-w-sm items-center justify-between gap-4 rounded-2xl bg-card p-5 shadow-raised">
      <span
        className={`text-sm font-medium transition-opacity duration-200 motion-reduce:transition-none ${isGone ? "opacity-40" : ""}`}
      >
        Price list 2027
      </span>
      <TwoStepButton
        question="Are you sure?"
        onConfirm={() => setGone(true)}
        done={isGone}
        undoLabel="Undo"
        onUndo={() => setGone(false)}
      >
        <TrashIcon />
        Delete
      </TwoStepButton>
    </div>
  )
}
