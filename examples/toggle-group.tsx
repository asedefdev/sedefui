"use client"

import * as React from "react"
import { PhoneIcon } from "@/registry/sedef/lib/icons"
import { BellIcon, MailIcon } from "@/registry/sedef/lib/more-icons"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"
import { ToggleGroup, ToggleGroupItem } from "@/registry/sedef/ui/toggle-group"

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
const listed = new Intl.ListFormat("en")
/** "Monday to Wednesday and Friday" */
function say(on: string[]) {
  if (on.length === 0) return "On no day. The report is off"
  if (on.length === 7) return "Every day, at 08:00"
  const runs: string[][] = []
  for (const day of on) {
    const last = runs.at(-1)
    if (last && days.indexOf(day) === days.indexOf(last.at(-1)!) + 1) last.push(day)
    else runs.push([day])
  }
  return `${listed.format(runs.flatMap((run) => (run.length > 2 ? [`${run[0]} to ${run.at(-1)}`] : run)))}, at 08:00`
}

/** Hold Monday down and pull to Friday. Neighbors that are on become one plate. */
export function ToggleGroupExample() {
  const [on, setOn] = React.useState(["Monday", "Tuesday", "Wednesday", "Friday"])
  const [ways, setWays] = React.useState(["mail"])
  return (
    <div className="flex w-full max-w-md flex-col gap-8 rounded-3xl bg-card p-6 text-sm shadow-raised">
      <div className="flex flex-col gap-3">
        <span id="report-days" className="font-medium">
          Send the open invoices on
        </span>
        <ToggleGroup aria-labelledby="report-days" value={on} onValueChange={setOn} className="w-full">
          {days.map((day) => (
            <ToggleGroupItem key={day} value={day} aria-label={day}>
              {day.slice(0, 2)}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <RollingNumber className="text-muted-foreground">{say(on)}</RollingNumber>
      </div>
      <div className="flex flex-col gap-3">
        <span id="report-ways" className="font-medium">
          Tell me by
        </span>
        <ToggleGroup aria-labelledby="report-ways" value={ways} onValueChange={setWays}>
          <ToggleGroupItem value="mail">
            <MailIcon />
            Mail
          </ToggleGroupItem>
          <ToggleGroupItem value="app">
            <BellIcon />
            App
          </ToggleGroupItem>
          <ToggleGroupItem value="phone" disabled>
            <PhoneIcon />
            Text
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
    </div>
  )
}
