"use client"

import * as React from "react"
import { Field, FieldLabel } from "@/registry/sedef/ui/field"
import { SegmentedControl, SegmentedControlItem } from "@/registry/sedef/ui/segmented-control"
import { Textarea } from "@/registry/sedef/ui/textarea"
import { Unfold } from "@/registry/sedef/ui/unfold"

export function UnfoldExample() {
  const [answer, setAnswer] = React.useState("no")
  return (
    <div className="flex w-full max-w-sm flex-col text-sm">
      <p className="pb-(--space-stack) text-pretty">Nordwerk asks for the goods two days later. Is that all right?</p>
      <SegmentedControl aria-label="Answer" value={answer} onValueChange={setAnswer}>
        <SegmentedControlItem value="yes">Yes</SegmentedControlItem>
        <SegmentedControlItem value="no">No</SegmentedControlItem>
      </SegmentedControl>
      <Unfold>
        {answer === "no" && (
          <Field className="pt-(--space-section)">
            <FieldLabel>What should they do instead?</FieldLabel>
            <Textarea defaultValue="Send half of it on time." />
          </Field>
        )}
      </Unfold>
      <p className="pt-(--space-section) text-muted-foreground">Nordwerk gets your answer at once.</p>
    </div>
  )
}
