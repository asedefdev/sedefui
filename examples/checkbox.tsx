"use client"

import * as React from "react"
import { Checkbox } from "@/registry/sedef/ui/checkbox"
import { Field, FieldChoices, FieldItem, FieldLabel, FieldLegend, FieldSet } from "@/registry/sedef/ui/field"

const news = ["New orders", "Late payments", "Low stock"]

export function CheckboxExample() {
  const [chosen, setChosen] = React.useState(["New orders", "Late payments"])
  return (
    <div className="flex w-full max-w-sm flex-col gap-(--space-section)">
      <Field>
        <FieldSet>
          <FieldLegend>Tell me about</FieldLegend>
          <FieldChoices>
            <FieldItem>
              <Checkbox
                checked={chosen.length === news.length}
                indeterminate={chosen.length > 0 && chosen.length < news.length}
                onCheckedChange={(checked) => setChosen(checked ? news : [])}
              />
              <FieldLabel>Everything</FieldLabel>
            </FieldItem>
            {news.map((name) => (
              <FieldItem key={name}>
                <Checkbox
                  checked={chosen.includes(name)}
                  onCheckedChange={(checked) =>
                    setChosen(checked ? [...chosen, name] : chosen.filter((one) => one !== name))
                  }
                />
                <FieldLabel>{name}</FieldLabel>
              </FieldItem>
            ))}
          </FieldChoices>
        </FieldSet>
      </Field>
      <Field orientation="horizontal">
        <Checkbox defaultChecked />
        <FieldLabel>Send a copy to me</FieldLabel>
      </Field>
    </div>
  )
}
