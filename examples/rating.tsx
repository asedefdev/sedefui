"use client"

import { Field, FieldLabel } from "@/registry/sedef/ui/field"
import { Rating, RatingValue } from "@/registry/sedef/ui/rating"

const words = ["Not at all", "A little", "Fairly", "Very", "Just what I needed"]

export function RatingExample() {
  return (
    <div className="flex flex-col gap-(--space-stack)">
      <Field>
        <FieldLabel>Was the last report useful?</FieldLabel>
        <Rating words={words} placeholder="Pick a pearl" defaultValue={4} />
      </Field>
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <RatingValue value={3.6} aria-label="3.6 of 5" className="[--control-height:var(--control-height-sm)]" />
        The team gives it 3.6
      </p>
    </div>
  )
}
