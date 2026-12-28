"use client"

import { CheckIcon, PlusIcon } from "@/registry/sedef/lib/icons"
import { ArrowRightIcon, TrashIcon } from "@/registry/sedef/lib/more-icons"
import * as React from "react"
import { Button, ButtonGroup } from "@/registry/sedef/ui/button"

const wait = (time: number) => new Promise((resolve) => setTimeout(resolve, time))

export function ButtonExample() {
  const [state, setState] = React.useState<"idle" | "pending" | "saved">("idle")
  const save = async () => {
    setState("pending")
    await wait(900)
    setState("saved")
    await wait(1600)
    setState("idle")
  }
  return (
    <div className="flex flex-col items-center gap-10">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button size="lg">
          Start a project
          <ArrowRightIcon />
        </Button>
        <Button size="lg" variant="outline">
          See the components
        </Button>
      </div>
      <ButtonGroup>
        <Button>Publish</Button>
        <Button variant="secondary">Save draft</Button>
      </ButtonGroup>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button pending={state === "pending"} onClick={save} className="w-22">
          {state === "saved" ? (
            <span key="saved" className="flex animate-in items-center gap-1.5 fade-in-0 motion-reduce:animate-none">
              <CheckIcon />
              Saved
            </span>
          ) : (
            "Save"
          )}
        </Button>
        <Button variant="outline">Cancel</Button>
        <Button variant="ghost">Skip</Button>
        <Button variant="destructive">
          <TrashIcon />
          Delete
        </Button>
        <Button variant="outline" size="icon" aria-label="Add row">
          <PlusIcon />
        </Button>
        <Button variant="ghost" size="icon" aria-label="Delete row">
          <TrashIcon />
        </Button>
      </div>
    </div>
  )
}
