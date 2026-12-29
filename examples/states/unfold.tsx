"use client"

import * as React from "react"
import { Button } from "@/registry/sedef/ui/button"
import { Unfold } from "@/registry/sedef/ui/unfold"

export function UnfoldStates({ long }: { long: boolean }) {
  const [isOpen, setOpen] = React.useState(true)
  const words = long
    ? "Bu fatura iki kez gelmiş olabilir. Aynı tutar ve aynı tarihle kayıtlı bir fatura daha var, ödemeden önce ikisini yan yana açıp karşılaştırın."
    : "This invoice may have come twice."
  return (
    <div className="flex max-w-sm flex-col gap-8 text-sm">
      {[isOpen, !isOpen].map((shown, index) => (
        <div key={index}>
          <Button variant="secondary" onClick={() => setOpen(!isOpen)}>
            {long ? "Değiştir" : "Change"}
          </Button>
          <Unfold>{shown && <p className="pt-(--space-stack) text-pretty">{words}</p>}</Unfold>
          <p className="pt-(--space-stack) text-muted-foreground">{long ? "Altındaki satır" : "The line below"}</p>
        </div>
      ))}
      <div className="flex flex-col gap-(--space-section)">
        <p>{long ? "Yukarıdaki satır" : "The line above"}</p>
        <Unfold>{!isOpen && <p className="text-pretty">{words}</p>}</Unfold>
        <p className="text-muted-foreground">{long ? "Altındaki satır" : "The line below"}</p>
      </div>
    </div>
  )
}
