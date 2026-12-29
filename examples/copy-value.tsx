"use client"

import { CopyButton, CopyValue, LinkValue } from "@/registry/sedef/ui/copy-value"

const labels = {
  copy: (name: string) => `Copy ${name}`,
  copied: "Copied",
  refused: (keys: string) => `Press ${keys}`,
  newTab: "opens in a new tab",
}
const account = [
  { name: "Holder", value: "Nordwerk Metall GmbH" },
  { name: "IBAN", value: "DE89 3704 0044 0532 0130 00", copies: "DE89370400440532013000" },
  { name: "Amount", value: "€48,210.00", copies: "48210.00" },
  { name: "Reference", value: "RE 20931" },
]

/** Press a row. The IBAN is read in groups of four, and copied without spaces. */
export function CopyValueExample() {
  return (
    <div className="w-full max-w-md rounded-3xl bg-card p-(--space-inset) text-sm shadow-raised">
      {account.map((one) => (
        <CopyValue key={one.name} {...one} labels={labels} />
      ))}
      <CopyValue name="Password" value="" copies="example-of-a-file-password" secret labels={labels} />
      <LinkValue name="Terms" value="https://example.com/suppliers/nordwerk/terms-of-payment-2027" labels={labels} />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 ps-3">
        <p className="min-w-0 flex-1 text-pretty text-muted-foreground">
          Four lines, ready for a payment form or a sheet
        </p>
        <CopyButton text={account.map((one) => `${one.name}\t${one.copies ?? one.value}`).join("\n")} labels={labels}>
          Copy all
        </CopyButton>
      </div>
    </div>
  )
}
