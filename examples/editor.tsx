"use client"

import * as React from "react"
import type { EditorProps } from "@/registry/sedef/ui/editor"
import { SegmentedControl, SegmentedControlItem } from "@/registry/sedef/ui/segmented-control"
import { useWritingPage } from "./writing-page"

/** An agent has left three suggestions. Select words, drag a paragraph, write @ to call somebody, or change the source. */
export function EditorExample() {
  const [shown, setShown] = React.useState<"text" | NonNullable<EditorProps["source"]>>("text")
  const { paper } = useWritingPage("en", { source: shown === "text" ? undefined : shown })
  return (
    <div className="flex w-full max-w-3xl flex-col items-center gap-4">
      <SegmentedControl aria-label="Shown as" value={shown} onValueChange={setShown}>
        <SegmentedControlItem value="text">Text</SegmentedControlItem>
        <SegmentedControlItem value="markdown">Markdown</SegmentedControlItem>
        <SegmentedControlItem value="html">HTML</SegmentedControlItem>
      </SegmentedControl>
      <div className="h-154 w-full">{paper}</div>
    </div>
  )
}
