"use client"

import * as React from "react"
import { CircleCheckIcon, UserIcon } from "@/registry/sedef/lib/icons"
import { MessageIcon } from "@/registry/sedef/lib/more-icons"
import { Avatar, AvatarFallback, type AvatarTone } from "@/registry/sedef/ui/avatar"
import { Button } from "@/registry/sedef/ui/button"
import { TabBar, TabBarFrame, TabBarItem } from "@/registry/sedef/ui/tab-bar"

const places = [
  { id: "talks", name: "Talks", icon: <MessageIcon /> },
  { id: "approvals", name: "Approvals", icon: <CircleCheckIcon /> },
  { id: "account", name: "Account", icon: <UserIcon /> },
]
const talks: { name: string; tone: AvatarTone; last: string; at: string }[] = [
  { name: "Bookings", tone: "sea", last: "Table for six on Friday is confirmed", at: "09:41" },
  { name: "Budget", tone: "sunset", last: "Two invoices are above the plan", at: "09:12" },
  { name: "Suppliers", tone: "moss", last: "Nordwerk has sent a new price list", at: "08:55" },
  { name: "Travel", tone: "lilac", last: "The night train to Vienna has two beds left", at: "Mon" },
  { name: "Stock", tone: "rose", last: "Hall 4 will run out of film on Thursday", at: "Mon" },
  { name: "Contracts", tone: "lagoon", last: "The lease ends in 40 days", at: "Sun" },
]
const requests = ["Pay €4,820 to Nordwerk Metall", "Send the offer to Gulf Bearings", "Book the night train to Vienna"]

/** A phone. Go to Approvals and allow one, and the mark counts down. On a wide screen the same bar stands at the side. */
export function TabBarExample() {
  const [place, setPlace] = React.useState("talks")
  const [waiting, setWaiting] = React.useState(requests)
  return (
    <TabBarFrame
      className="h-110 w-full max-w-sm overflow-clip rounded-3xl bg-bed"
      bar={
        <TabBar label="Places of the app">
          {places.map(({ id, name, icon }) => (
            <TabBarItem
              key={id}
              href={`#${id}`}
              onClick={(event) => {
                // A router would do this.
                event.preventDefault()
                setPlace(id)
              }}
              current={place === id}
              icon={icon}
              count={id === "approvals" ? waiting.length || undefined : undefined}
              countLabel={`${waiting.length} are waiting`}
            >
              {name}
            </TabBarItem>
          ))}
        </TabBar>
      }
    >
      <div className="flex flex-col gap-(--space-stack) p-(--space-inset) text-sm">
        <h2 className="text-xl font-medium tracking-tight">{places.find(({ id }) => id === place)!.name}</h2>
        {place === "talks" && (
          <ul className="flex flex-col gap-(--space-stack)">
            {talks.map(({ name, tone, last, at }, index) => (
              <li key={name} className="flex min-w-0 items-center gap-3">
                <Avatar kind="agent" size="lg" tone={tone} cut={(index + 1) as 1}>
                  <AvatarFallback>{name[0]}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{name}</p>
                  <p className="truncate text-muted-foreground">{last}</p>
                </div>
                <span className="text-xs text-muted-foreground">{at}</span>
              </li>
            ))}
          </ul>
        )}
        {place === "approvals" &&
          (waiting.length > 0 ? (
            <ul className="flex flex-col gap-(--space-item)">
              {waiting.map((request) => (
                <li
                  key={request}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-card p-(--space-stack) shadow-raised"
                >
                  <span className="min-w-0 text-pretty">{request}</span>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setWaiting((now) => now.filter((one) => one !== request))}
                  >
                    Allow
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground">Nothing waits for you.</p>
          ))}
        {place === "account" && <p className="text-muted-foreground">Ada Lovelace, ada@example.com</p>}
      </div>
    </TabBarFrame>
  )
}
