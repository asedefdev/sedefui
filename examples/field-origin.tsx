"use client"

import * as React from "react"
import { type Proposal, useFieldOrigins } from "@/registry/sedef/lib/field-origins"
import { Button } from "@/registry/sedef/ui/button"
import { Field, FieldLabel } from "@/registry/sedef/ui/field"
import {
  FieldOrigin,
  FieldOriginActions,
  FieldOriginLater,
  FieldOriginSource,
  FieldOriginSummary,
} from "@/registry/sedef/ui/field-origin"
import { Input } from "@/registry/sedef/ui/input"

const fields = { supplier: "Supplier", term: "Payment term", limit: "Liability limit" }
type Contract = Record<keyof typeof fields, string>
const names = Object.keys(fields) as (keyof Contract)[]
const words = { suggested: "Suggested", accepted: "Accepted", edited: "Changed by you", reverted: "Reverted" }

const first: Record<keyof Contract, Proposal<string>> = {
  supplier: { value: "Hopper Logistics", source: { label: "Contract, page 1" } },
  term: { value: "45 days", source: { label: "Contract, clause 4" } },
  limit: { value: "€250,000", source: { label: "Contract, clause 9" }, needsReview: true },
}
const second: typeof first = {
  supplier: { value: "Hopper Logistics GmbH", source: { label: "Company register" } },
  term: { value: "60 days", source: { label: "Amendment 2" } },
  limit: { value: "€500,000", source: { label: "Amendment 2" }, needsReview: true },
}

/** The agent is only for show. What it may and may not do is real. */
export function FieldOriginExample() {
  const [values, setValues] = React.useState<Contract>({ supplier: "", term: "30 days", limit: "" })
  const origins = useFieldOrigins<Contract>({
    values,
    onChange: (name, value) => setValues((old) => ({ ...old, [name]: value })),
  })
  const { propose } = origins
  const fill = React.useCallback(
    (proposals: typeof first) => {
      for (const name of names) propose(name, proposals[name])
    },
    [propose],
  )
  React.useEffect(() => fill(first), [fill])

  const left = origins.pending.length
  return (
    <div className="flex w-full max-w-md flex-col gap-(--space-inset) rounded-2xl bg-card shadow-raised p-(--space-inset)">
      <FieldOriginSummary count={left} action={{ label: "Accept the rest", onClick: origins.acceptRest }}>
        {left === 0
          ? "You have looked at every field"
          : left === 1
            ? "1 field to look at"
            : `${left} fields to look at`}
      </FieldOriginSummary>
      {names.map((name) => {
        const entry = origins.entry(name)
        return (
          <Field key={name}>
            <FieldLabel>{fields[name]}</FieldLabel>
            <FieldOrigin
              state={entry?.state}
              stateLabel={
                entry &&
                (entry.state === "suggested" && entry.proposal.needsReview ? "Please check" : words[entry.state])
              }
              needsReview={entry?.proposal.needsReview}
            >
              <Input value={values[name]} onChange={(event) => origins.change(name, event.target.value)} />
              {entry && <FieldOriginSource>{entry.proposal.source.label}</FieldOriginSource>}
              {entry && (
                <FieldOriginActions
                  acceptLabel="Accept"
                  revertLabel="Revert"
                  onAccept={() => origins.accept(name)}
                  onRevert={() => origins.revert(name)}
                />
              )}
              {entry?.later && (
                <FieldOriginLater
                  takeLabel="Use it"
                  dismissLabel="Dismiss"
                  onTake={() => origins.takeLater(name)}
                  onDismiss={() => origins.dismissLater(name)}
                >
                  New suggestion: <strong className="font-medium">{entry.later.value}</strong>
                </FieldOriginLater>
              )}
            </FieldOrigin>
          </Field>
        )
      })}
      <Button variant="outline" size="sm" className="self-start" onClick={() => fill(second)}>
        Let the agent read the amendment
      </Button>
    </div>
  )
}
