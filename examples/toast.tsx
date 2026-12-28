"use client"

import { Button } from "@/registry/sedef/ui/button"
import { toast } from "@/registry/sedef/ui/toast"

export function ToastExample() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Button
        variant="outline"
        onClick={() =>
          toast.add({
            title: "Page unpublished",
            description: "Visitors no longer see it.",
            type: "success",
            action: { label: "Undo", onClick: () => toast.add({ title: "Page published again" }) },
          })
        }
      >
        Unpublish
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.add({
            title: "The page was not saved",
            description: "Check your connection and try again.",
            type: "error",
          })
        }
      >
        Show an error
      </Button>
    </div>
  )
}
