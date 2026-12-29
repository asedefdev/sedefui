"use client"

import * as React from "react"
import { wallOf } from "@/registry/sedef/lib/time"
import { QrCode } from "@/registry/sedef/ui/qr-code"

const inMinutes = (minutes: number) => wallOf(Date.now() + minutes * 60_000)

/** Point your phone at it. It is a real code, and opens the page of the library. */
export function QrCodeExample() {
  const [until, setUntil] = React.useState<string>()
  // The clock of a server is not the one of the reader, so the time is only known here.
  React.useEffect(() => setUntil(inMinutes(20)), [])
  return (
    <div className="w-full max-w-lg rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <QrCode
        value="https://sedefui.dev"
        label="Sign delivery LS-20418 on your phone"
        until={until}
        onRenew={async () => {
          await new Promise((done) => setTimeout(done, 900))
          setUntil(inMinutes(20))
        }}
        locale="en"
        labels={{
          code: "QR code",
          making: "Making the code",
          until: (when) => `Works until ${when}. Your signature appears here.`,
          ended: "This code has ended",
          renew: "New code",
        }}
      />
    </div>
  )
}
