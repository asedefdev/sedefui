"use client"

import * as React from "react"
import { Blocked, BlockedAction, BlockedReason } from "@/registry/sedef/ui/blocked"
import { Button } from "@/registry/sedef/ui/button"
import { toast } from "@/registry/sedef/ui/toast"

export function BlockedExample() {
  const [approved, setApproved] = React.useState(false)
  return (
    <Blocked
      when={!approved}
      render={
        <Button
          onClick={() => {
            toast.add({ title: "Page published" })
            setApproved(false)
          }}
        >
          Publish
        </Button>
      }
    >
      <BlockedReason>Legal has to approve this page first.</BlockedReason>
      <BlockedAction onClick={() => setApproved(true)}>Ask for approval</BlockedAction>
    </Blocked>
  )
}
