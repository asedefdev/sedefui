"use client"

import * as React from "react"
import { PeoplePicker, type PeoplePickerLabels, type Pickable } from "@/registry/sedef/ui/people-picker"
import { SegmentedControl, SegmentedControlItem } from "@/registry/sedef/ui/segmented-control"
import { toast } from "@/registry/sedef/ui/toast"

export const labels: PeoplePickerLabels = {
  placeholder: "A person, a team or an agent",
  another: "Somebody else",
  chosen: "chosen",
  ask: "Ask for the right",
  remove: (name) => `Remove ${name}`,
  able: (able, all) => `${able} of ${all} can sign this`,
  none: "Nobody by that name works here",
}
const money = (value: number) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(value)

type Colleague = Omit<Pickable, "may" | "blocked" | "canAsk"> & {
  /** Up to which amount this one may sign. */
  limit: number
  away?: string
}
const colleagues: Colleague[] = [
  { id: "ines", name: "Inês Duarte", kind: "person", note: "Chief financial officer", limit: 1000000 },
  { id: "omar", name: "Omar Haddad", kind: "person", note: "Finance director", limit: 250000 },
  {
    id: "board",
    name: "The board",
    kind: "team",
    note: "3 people, one is enough",
    members: ["Ada Yılmaz", "Inês Duarte", "Rui Sá"],
    limit: 1000000,
  },
  {
    id: "audit",
    name: "Finance control",
    kind: "team",
    note: "5 people, two have to agree",
    members: ["Omar Haddad", "Deniz Kaya", "Maya Berg"],
    limit: 250000,
  },
  { id: "deniz", name: "Deniz Kaya", kind: "person", note: "Controller", limit: 50000 },
  { id: "lena", name: "Lena Vogt", kind: "person", note: "Team lead, purchasing", limit: 10000 },
  {
    id: "ada",
    name: "Ada Yılmaz",
    kind: "person",
    note: "Managing director",
    limit: 1000000,
    away: "away until 4 January",
  },
  { id: "ledger", name: "Ledger", kind: "agent", note: "Checks invoices against orders", tone: "lagoon", limit: 0 },
  { id: "scout", name: "Scout", kind: "agent", note: "Compares offers", tone: "sunset", limit: 0 },
]

/** What the app knows about somebody, for an amount. */
function pickable({ limit, away, ...one }: Colleague, need: number): Pickable {
  if (away) return { ...one, blocked: away }
  if (one.kind === "agent") return { ...one, blocked: "an agent cannot sign" }
  if (limit < need) return { ...one, blocked: `signs up to ${money(limit)} only`, canAsk: true }
  return { ...one, may: `up to ${money(limit)}` }
}

/** Change the amount, and who may not sign it is seen before anybody is chosen. */
export function PeoplePickerExample() {
  const [value, setValue] = React.useState(["omar"])
  const [need, setNeed] = React.useState("84000")
  return (
    <div className="flex w-full max-w-xl flex-col gap-(--space-stack)">
      <SegmentedControl
        aria-label="How much it is"
        value={need}
        onValueChange={(next) => {
          setNeed(next as string)
          setValue(value.filter((id) => colleagues.find((one) => one.id === id)!.limit >= Number(next)))
        }}
        className="mx-auto"
      >
        {["8000", "84000", "310000"].map((one) => (
          <SegmentedControlItem key={one} value={one}>
            {money(Number(one))}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
      <div className="overflow-hidden rounded-3xl bg-card p-(--space-inset) shadow-raised">
        <PeoplePicker
          label="Who should approve it?"
          purpose={`for ${money(Number(need))}`}
          locale="en-GB"
          labels={labels}
          options={colleagues.map((one) => pickable(one, Number(need)))}
          value={value}
          onValueChange={setValue}
          onBlocked={(one) =>
            toast.add(
              one.canAsk
                ? {
                    title: "Inês Duarte was asked",
                    description: `Whether ${one.name} may sign ${money(Number(need))}, this once.`,
                  }
                : one.kind === "agent"
                  ? { title: `${one.name} cannot sign`, description: "An agent may check it, a person has to sign." }
                  : { title: `${one.name} is ${one.blocked}`, description: "Inês Duarte stands in until then." },
            )
          }
        />
      </div>
    </div>
  )
}
