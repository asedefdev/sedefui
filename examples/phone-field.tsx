"use client"

import * as React from "react"
import { Button } from "@/registry/sedef/ui/button"
import { PhoneField, type PhoneFieldLabels } from "@/registry/sedef/ui/phone-field"

const labels: PhoneFieldLabels = {
  country: (name) => `Country, ${name}`,
  search: "Country or code",
  none: "No country has this name or code",
  wrong: (country, least, most) =>
    `Numbers in ${country} have ${least === most ? least : `${least} to ${most}`} digits`,
  unknown: "No country has this code",
}
/** As they stand below real mails. */
const signatures = [
  ["Lena Vogt", "0049 (0)30 23125 014"],
  ["Inês Duarte", "tel:+351 912-345-678"],
  ["Tom Ashworth", "+44 (0)20 7946 0958 ext. 12"],
] as const

/** Type a code such as +33, or put in a number the way somebody wrote it. */
export function PhoneFieldExample() {
  const [phone, setPhone] = React.useState("+905321234567")
  return (
    <div className="@container w-full max-w-3xl">
      <div className="grid grid-cols-1 gap-x-10 gap-y-(--space-section) rounded-3xl bg-card p-(--space-inset) text-sm shadow-raised @2xl:grid-cols-2">
        <PhoneField
          label="Who to call about invoice INV-2048"
          value={phone}
          onValueChange={setPhone}
          home="TR"
          locale="en"
          labels={labels}
          help="Begin with + for another country"
          autoComplete="off"
        />
        <div className="flex min-w-0 flex-col gap-1">
          <h3 className="font-medium">As they wrote it in their mails</h3>
          <ul className="-mx-3">
            {signatures.map(([name, written]) => (
              <li key={name}>
                <Button
                  variant="ghost"
                  className="h-auto w-full flex-col items-start gap-0 rounded-2xl px-3 py-1.5 text-start whitespace-normal text-foreground"
                  onClick={() => setPhone(written)}
                >
                  <span>{name}</span>
                  <span className="font-normal text-muted-foreground">{written}</span>
                </Button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
