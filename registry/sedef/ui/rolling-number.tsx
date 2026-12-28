"use client"

import * as React from "react"
import { cn } from "cn"

import { smoothText } from "@/registry/sedef/lib/motion"

/** A number that rolls to its new value, digit by digit. It takes text, so the app says how the number is written and what stands around it. */
function RollingNumber({ className, ...props }: React.ComponentProps<"span">) {
  return <span ref={smoothText} data-slot="rolling-number" className={cn("tabular-nums", className)} {...props} />
}

export { RollingNumber }
