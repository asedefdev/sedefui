"use client"

import * as React from "react"
import { OneTimeCode, type OneTimeCodeLabels } from "@/registry/sedef/ui/one-time-code"

const labels: OneTimeCodeLabels = {
  digit: (place, of) => `Digit ${place} of ${of}`,
  help: "It is checked when it is complete",
  checking: "Checking",
  wrong: (tries) => `That code was not right. ${tries === 1 ? "1 try" : `${tries} tries`} left`,
  locked: "That was the last try. Ask for a new code",
  failed: "It could not be checked. Press Enter to try again",
  right: "Right. You are in",
  resend: "Send a new code",
  resendIn: (time) => `New code in ${time}`,
}
const wait = 30_000

/** Try a wrong one first. A real app asks its server, which also counts the tries. */
export function OneTimeCodeExample() {
  const [tries, setTries] = React.useState(3)
  const [resendAt, setResendAt] = React.useState<number>()
  React.useEffect(() => setResendAt(Date.now() + wait), [])
  return (
    <div className="flex w-full max-w-md flex-col gap-(--space-stack) rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <div>
        <h3 className="text-lg font-medium tracking-tight">Enter the code from your phone</h3>
        <p className="mt-1 text-sm text-pretty text-muted-foreground">
          Sent to{" "}
          <bdi dir="ltr" className="whitespace-nowrap">
            +90 5•• ••• •• 42
          </bdi>
          . Here it is <span className="whitespace-nowrap">482 913</span>.
        </p>
      </div>
      <OneTimeCode
        label="Code from your phone"
        labels={labels}
        tries={tries}
        onCheck={async (code) => {
          await new Promise((resolve) => setTimeout(resolve, 900))
          if (code === "482913") return true
          setTries((left) => left - 1)
          return false
        }}
        resendAt={resendAt}
        onResend={() => {
          setTries(3)
          setResendAt(Date.now() + wait)
        }}
      />
    </div>
  )
}
