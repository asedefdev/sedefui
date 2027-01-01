"use client"

import * as React from "react"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/registry/sedef/ui/breadcrumb"
import { Button } from "@/registry/sedef/ui/button"
import { DropdownMenuItem } from "@/registry/sedef/ui/dropdown-menu"
import { PageHeader } from "@/registry/sedef/ui/page-header"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

const stages = [
  { state: "Waits for approval", tone: "waiting", action: "Approve" },
  { state: "Approved", tone: "good", action: "Send the order" },
  { state: "Ordered", tone: "good", action: "Start over" },
] as const
const lines = [
  ["Kiln shelves, 60 × 60", "€1,200"],
  ["Glaze, matt white", "€4,919"],
  ["Glaze, sand", "€8,638"],
  ["Clay body, grey", "€3,157"],
  ["Packing straw", "€6,876"],
  ["Pallets", "€1,395"],
  ["Kiln thermometer", "€5,114"],
  ["Gloves", "€8,833"],
  ["Transport to Bilecik", "€3,352"],
  ["Insurance", "€4,726"],
]

/** Where a record lies, in the quiet way that fits above a name. */
export const RecordPath = ({ label, places }: { label: string; places: string[] }) => (
  <Breadcrumb aria-label={label}>
    <BreadcrumbList>
      {places.map((place, index) => (
        <React.Fragment key={place}>
          {index > 0 && <BreadcrumbSeparator className="text-foreground/30">/</BreadcrumbSeparator>}
          <BreadcrumbItem>
            <BreadcrumbLink href="#" onClick={(event) => event.preventDefault()}>
              {place}
            </BreadcrumbLink>
          </BreadcrumbItem>
        </React.Fragment>
      ))}
    </BreadcrumbList>
  </Breadcrumb>
)

/** Scroll the request, and its header gets thin. Press the main button, and the next thing to do takes its place. */
export function PageHeaderExample() {
  const [at, setAt] = React.useState(0)
  const { state, tone, action } = stages[at]!
  return (
    <div className="w-full max-w-4xl overflow-hidden rounded-3xl bg-card text-sm shadow-raised">
      <div tabIndex={0} role="region" aria-label="The request" className="h-96 overflow-y-auto outline-hidden">
        <PageHeader
          level={2}
          path={<RecordPath label="Where it lies" places={["Purchasing", "Requests"]} />}
          title="Supplies for the Bilecik kiln"
          state={state}
          tone={tone}
          facts="PR-3291, €48,210, asked for by Lena Vogt, needed by 15 January"
          action={
            <Button className="min-w-[min(8.5rem,60vw)]" onClick={() => setAt((at + 1) % stages.length)}>
              <RollingNumber>{action}</RollingNumber>
            </Button>
          }
          more={
            <>
              <DropdownMenuItem>Copy it</DropdownMenuItem>
              <DropdownMenuItem>Print it</DropdownMenuItem>
              <DropdownMenuItem>Withdraw it</DropdownMenuItem>
            </>
          }
          moreLabel="More"
        />
        <div className="px-(--space-inset) pb-8">
          {lines.map(([name, price]) => (
            <div key={name} className="flex h-(--row-height) items-center justify-between gap-3">
              <span className="truncate">{name}</span>
              <span className="shrink-0 text-muted-foreground">{price}</span>
            </div>
          ))}
          <p className="mt-6 max-w-prose text-pretty text-muted-foreground">
            The old shelves bend at 1,240 degrees and one of them broke in November. The supplier keeps the price of
            last year until 15 January.
          </p>
          <p className="mt-3 max-w-prose text-pretty text-muted-foreground">
            The glazes come from the same batch as in summer, so tiles from both can lie on one floor.
          </p>
        </div>
      </div>
    </div>
  )
}
