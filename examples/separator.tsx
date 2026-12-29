"use client"

import * as React from "react"
import { Button } from "@/registry/sedef/ui/button"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"
import { SegmentedControl, SegmentedControlItem } from "@/registry/sedef/ui/segmented-control"
import { Separator, SeparatorRow } from "@/registry/sedef/ui/separator"

const line = (name: string, amount: string) => (
  <div className="flex h-(--row-height) items-center gap-3">
    <span className="min-w-0 flex-1 truncate">{name}</span>
    <RollingNumber>{amount}</RollingNumber>
  </div>
)

/** Mark all as read, and the strong line turns quiet. Make the facts narrow, and no separator stands at the start of a line. */
export function SeparatorExample() {
  const [isRead, setRead] = React.useState(false)
  const [room, setRoom] = React.useState("wide")
  return (
    <div className="flex w-full max-w-md flex-col gap-8 rounded-3xl bg-card p-6 text-sm shadow-raised">
      <div>
        {line("Nordwerk Metall", "€48,210")}
        {line("Loire Emballages", "€7,425")}
        <Separator strong={!isRead} className="my-1.5">
          {isRead ? "You have read everything" : "New since you were here, 09:40"}
        </Separator>
        {line("Hansa Spedition", "€3,180")}
        {line("Marmara Seramik", "€12,680")}
        <Separator className="my-1.5" />
        <div className="font-medium">{line("Together", "€71,495")}</div>
      </div>
      <div className="flex flex-col gap-3">
        <div
          data-room={room}
          className="min-h-[3lh] max-w-96 transition-[max-width] duration-300 data-[room=narrow]:max-w-60 motion-reduce:transition-none"
        >
          <SeparatorRow className="text-muted-foreground">
            <span>INV-20931</span>
            <span>Due 19 January</span>
            <span>30 days</span>
            <span>Lena Vogt</span>
          </SeparatorRow>
        </div>
        <div className="flex flex-wrap items-center gap-(--space-item)">
          <SegmentedControl
            aria-label="Room for the facts"
            value={room}
            onValueChange={(next) => setRoom(next as string)}
          >
            <SegmentedControlItem value="wide">Wide</SegmentedControlItem>
            <SegmentedControlItem value="narrow">Narrow</SegmentedControlItem>
          </SegmentedControl>
          <Button variant="ghost" onClick={() => setRead(!isRead)}>
            {isRead ? "Mark as new" : "Mark as read"}
          </Button>
        </div>
      </div>
    </div>
  )
}
