"use client"

import * as React from "react"
import { Field as FieldPrimitive } from "@base-ui/react/field"

interface ShapedInputProps extends Omit<React.ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "ref"> {
  /** As it is read. */
  text: string
  /** As the form gets it. */
  value: string
  /** Gets what is there after a change, before it is shaped again. When it reads a sign as another one, it gives back the text with that one. */
  onText: (text: string, event: React.ChangeEvent<HTMLInputElement>) => string | void
  /** Whether a character was typed, and is not one of those that the shape puts between them. */
  isMeant: (character: string) => boolean
}

/** An input whose text is shaped anew while somebody writes in it. The caret stays behind the same characters, and the form gets the plain value. */
export function ShapedInput({ text, value, onText, isMeant, name, ...props }: ShapedInputProps) {
  const at = React.useRef<{ input: HTMLInputElement; behind: number }>(undefined)
  React.useLayoutEffect(() => {
    const held = at.current
    at.current = undefined
    if (!held || document.activeElement !== held.input) return
    let [left, place] = [held.behind, 0]
    const { value } = held.input
    while (left > 0 && place < value.length) if (isMeant(value[place++]!)) left--
    held.input.setSelectionRange(place, place)
  })
  return (
    <FieldPrimitive.Control
      name={name}
      value={text}
      autoComplete="off"
      {...props}
      render={(own) => {
        const { name: fieldName, defaultValue: _, ...field } = own as React.ComponentProps<"input">
        return (
          <>
            {/* sedef-ignore no-raw-element: This is the input of the Sedef component. */}
            <input
              {...field}
              onChange={(event) => {
                const { value, selectionEnd } = event.target
                field.onChange?.(event)
                const before = (onText(value, event) ?? value).slice(0, selectionEnd ?? value.length)
                at.current = { input: event.target, behind: [...before].filter(isMeant).length }
              }}
            />
            {fieldName && <input type="hidden" name={fieldName} value={value} disabled={field.disabled} />}
          </>
        )
      }}
    />
  )
}
