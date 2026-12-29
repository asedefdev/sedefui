"use client"

import * as React from "react"
import {
  createHoverDetails,
  HoverDetails,
  HoverDetailsContent,
  HoverDetailsTrigger,
} from "@/registry/sedef/ui/hover-details"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

interface Supplier {
  name: string
  city: string
  facts: Record<string, string>
}
const suppliers = {
  nordwerk: {
    name: "Nordwerk Metall",
    city: "Hamburg, Germany",
    facts: { Open: "€96,330", Late: "Nothing", "Paid within": "30 days", Contact: "Lena Vogt" },
  },
  marmara: {
    name: "Marmara Seramik",
    city: "Bilecik, Türkiye",
    facts: { Open: "€12,680", Late: "2 invoices", "Paid within": "45 days", Contact: "Deniz Kaya" },
  },
  hansa: {
    name: "Hansa Spedition",
    city: "Bremen, Germany",
    facts: { Open: "€9,310", Late: "Nothing", "Paid within": "14 days", Contact: "Omar Haddad" },
  },
}

/** The card of a supplier: a name, a place and four facts. */
function SupplierFacts({ supplier }: { supplier: Supplier }) {
  return (
    <div className="flex flex-col gap-3">
      <div>
        <RollingNumber className="block font-medium">{supplier.name}</RollingNumber>
        <RollingNumber className="block text-muted-foreground">{supplier.city}</RollingNumber>
      </div>
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5">
        {Object.entries(supplier.facts).map(([name, value]) => (
          <React.Fragment key={name}>
            <dt className="text-muted-foreground">{name}</dt>
            <dd className="text-end">
              <RollingNumber>{value}</RollingNumber>
            </dd>
          </React.Fragment>
        ))}
      </dl>
    </div>
  )
}

/** Wait on a name, then go to the next one. The card goes along, and does not close and open again. */
export function HoverDetailsExample() {
  const [details] = React.useState(() => createHoverDetails<Supplier>())
  const name = (id: keyof typeof suppliers) => (
    <HoverDetailsTrigger handle={details} payload={suppliers[id]} href="#show=hover-details">
      {suppliers[id].name}
    </HoverDetailsTrigger>
  )
  return (
    <div className="w-full max-w-xl rounded-3xl bg-card p-6 leading-loose text-pretty shadow-raised">
      <p>
        Three deliveries are behind this delay. {name("nordwerk")} sent the plates a week late, so {name("marmara")}{" "}
        could not start before the 18th, and {name("hansa")} moved the freight into January.
      </p>
      <HoverDetails handle={details}>
        {({ payload }) => <HoverDetailsContent>{payload && <SupplierFacts supplier={payload} />}</HoverDetailsContent>}
      </HoverDetails>
    </div>
  )
}
