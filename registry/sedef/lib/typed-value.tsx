"use client"

import * as React from "react"

interface TypedValueProps extends Omit<React.ComponentProps<"input">, "value" | "defaultValue" | "onChange"> {
  /** The value as it is read. */
  text: string
  /** Gets what is typed, sign by sign. After Escape it gets the text from before once more. Where it gives back false, the text cannot be a value here, such as a minus. It stays there and is marked, until somebody writes something else. */
  onText: (text: string) => boolean | void
}

/** An input for numbers in a table. It shows the value as it is written, and while somebody types what they type. All of it is chosen when it is reached, so that typing takes its place, as in a spreadsheet. */
export function TypedValue({ text, onText, onFocus, onBlur, onKeyDown, ...props }: TypedValueProps) {
  const [typed, setTyped] = React.useState<{ draft: string; refused?: string }>()
  // Another value that has come in the meantime is shown in place of what could not be one.
  const isRefused = typed?.refused === text
  const draft = typed && (typed.refused === undefined || isRefused) ? typed.draft : undefined
  const before = React.useRef(text)
  return (
    // sedef-ignore no-raw-element: It lies in a cell, where the bed of an Input would be a second one.
    <input
      autoComplete="off"
      {...props}
      value={draft ?? text}
      aria-invalid={isRefused || props["aria-invalid"]}
      onFocus={(event) => {
        before.current = text
        event.currentTarget.select()
        onFocus?.(event)
      }}
      onChange={(event) => {
        const draft = event.target.value
        setTyped({ draft, refused: onText(draft) === false ? text : undefined })
      }}
      onBlur={(event) => {
        if (!isRefused) setTyped(undefined)
        onBlur?.(event)
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && draft !== undefined && !event.nativeEvent.isComposing) {
          // It brings the value back, and does not also close what the input stands in.
          event.preventDefault()
          event.stopPropagation()
          setTyped(undefined)
          onText(before.current)
        } else onKeyDown?.(event)
      }}
    />
  )
}
