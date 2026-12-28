"use client"

import * as React from "react"
import { RotateCcwIcon } from "@/registry/sedef/lib/icons"
import { Button } from "@/registry/sedef/ui/button"
import { RichText } from "@/registry/sedef/ui/rich-text"
import { pages } from "./writing"
import { useWriter } from "./writer"

const text = `${pages.en.answer}\n${pages.en.asks[1]!.answer}`

/** An answer as it comes in. A real app passes on what its agent streams. */
export function RichTextExample() {
  const { writing, write } = useWriter()
  const [written, setWritten] = React.useState("")
  const start = React.useCallback(() => write(0, text, () => setWritten(text)), [write])
  React.useEffect(start, [start])
  const isWriting = Boolean(writing) || !written
  return (
    <div className="flex w-full max-w-lg flex-col gap-4 rounded-3xl bg-card p-(--space-inset) text-start text-sm shadow-raised">
      <RichText
        text={writing ? text.slice(0, writing.length) : written}
        busy={isWriting}
        copyLabel="Copy"
        heading={3}
        className="h-152 overflow-y-auto px-2"
      />
      <Button
        variant="outline"
        size="sm"
        inert={isWriting}
        className="self-start transition inert:opacity-45 motion-reduce:transition-none"
        onClick={start}
      >
        <RotateCcwIcon />
        Write again
      </Button>
    </div>
  )
}
