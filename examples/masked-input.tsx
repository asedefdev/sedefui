"use client"

import { ibanMask, turkishIdentityMask, turkishMobileMask } from "@/registry/sedef/lib/masks"
import { MaskedInput, type MaskedInputLabels } from "@/registry/sedef/ui/masked-input"

const labels: MaskedInputLabels = {
  left: (many) => `${many} left`,
  missing: (many) => (many === 1 ? "1 is missing" : `${many} are missing`),
  wrong: "A digit is wrong, or two are swapped",
  right: "The check digits are right",
}

/** Change the last digit of an IBAN, or paste another one in any form. */
export function MaskedInputExample() {
  return (
    <div className="grid w-full max-w-3xl grid-cols-1 gap-(--space-section) rounded-3xl bg-card p-(--space-inset) shadow-raised md:grid-cols-2">
      <MaskedInput
        label="IBAN"
        mask={ibanMask("TR")}
        defaultValue="TR330006100519786457841326"
        locale="en"
        labels={labels}
        help="Paste it in any form"
        inputMode="text"
      />
      <MaskedInput
        label="Account of the supplier"
        mask={ibanMask("TR")}
        defaultValue="DE89370400440532013"
        locale="en"
        labels={labels}
        help="Begins with the country"
        inputMode="text"
      />
      <MaskedInput
        label="Mobile number"
        mask={turkishMobileMask}
        lead="+90"
        locale="en"
        labels={{ ...labels, wrong: "Mobile numbers begin with 5", right: "Complete" }}
        help="For the code when you pay"
        inputMode="tel"
        autoComplete="tel-national"
      />
      <MaskedInput
        label="Identity number"
        mask={turkishIdentityMask}
        defaultValue="10000000146"
        locale="en"
        labels={labels}
        help="Of the person who signs"
        disabled
      />
    </div>
  )
}
