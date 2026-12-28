"use client"

import * as React from "react"
import { Field as FieldPrimitive } from "@base-ui/react/field"
import { cn } from "cn"

import { TriangleAlertIcon, XIcon } from "@/registry/sedef/lib/icons"
import { passLight, smoothHeight, still } from "@/registry/sedef/lib/motion"
import { useFieldValue } from "@/registry/sedef/lib/use-field-value"

/** What happened, for the app to say in an element with role="status". */
type ValuesNote = { kind: "added" | "known" | "removed"; values: string[] }

type ValuesInputProps = {
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  /** The form gets one entry for each value. Read them with getAll. */
  name?: string
  /** What ends a value while typing, and parts what is pasted: a comma, a semicolon or a new line. For values without spaces, such as addresses, pass /[\s,;]+/. */
  separator?: RegExp
  onNote?: (note: ValuesNote) => void
  placeholder?: string
  /** Names the button that removes a value. */
  removeLabel: (value: string) => string
  /** Names the button that opens a value to change it. */
  editLabel: (value: string) => string
  inputMode?: "text" | "email" | "numeric" | "tel" | "url"
  disabled?: boolean
  id?: string
  className?: string
  "aria-label"?: string
} & (
  | {
      /** Whether a value can be used. One that cannot stays, marked, until it is put right. */
      isValid: (value: string) => boolean
      /** Says what is wrong with a marked value, such as "not complete". */
      invalidLabel: string
    }
  | { isValid?: undefined; invalidLabel?: undefined }
)

const nothing: string[] = []

/** Many values in one field. The place to type moves between them like a caret between words, and a value opens where it lies. */
function ValuesInput({
  value: given,
  defaultValue,
  onValueChange,
  name,
  separator = /[,;\n،؛]+/,
  onNote,
  isValid,
  invalidLabel,
  placeholder,
  removeLabel,
  editLabel,
  inputMode,
  disabled,
  id,
  className,
  "aria-label": label,
}: ValuesInputProps) {
  const list = React.useRef<HTMLDivElement>(null)
  const [known, change] = useFieldValue(list, given, defaultValue, onValueChange)
  const value = known ?? nothing
  const [text, setText] = React.useState("")
  /** Where the typed text will go. */
  const [at, setAt] = React.useState(value.length)
  const [leaving, setLeaving] = React.useState(nothing)
  const input = React.useRef<HTMLInputElement>(null)
  const place = Math.min(at, value.length)
  const wantsFocus = React.useRef(false)
  /** For what happens a moment later, when a value has left. */
  const latest = React.useRef({ value, place, change })
  React.useLayoutEffect(() => {
    latest.current = { value, place, change }
  })
  React.useLayoutEffect(() => {
    if (!wantsFocus.current) return
    wantsFocus.current = false
    input.current!.focus({ preventScroll: true })
  })
  const moveTo = (next: number) => {
    // Now, for when the place stays the same, and once more after the field has moved.
    input.current!.focus({ preventScroll: true })
    wantsFocus.current = true
    setAt(Math.min(value.length, Math.max(0, next)))
  }

  const add = (typed: string) => {
    const parts = typed
      .split(separator)
      .map((part) => part.trim())
      .filter(Boolean)
    const fresh = [...new Set(parts)].filter((part) => !value.includes(part))
    const old = parts.filter((part) => value.includes(part))
    // The light shows where it already is.
    for (const chip of list.current!.querySelectorAll<HTMLElement>("[data-value]"))
      if (old.includes(chip.dataset.value!)) passLight(chip)
    setText("")
    if (old.length > 0) onNote?.({ kind: "known", values: old })
    if (fresh.length === 0) return
    change([...value.slice(0, place), ...fresh, ...value.slice(place)])
    setAt(place + fresh.length)
    wantsFocus.current = document.activeElement === input.current
    if (old.length === 0) onNote?.({ kind: "added", values: fresh })
  }
  const remove = (one: string) => {
    if (leaving.includes(one)) return
    setLeaving((all) => [...all, one])
    setTimeout(
      () => {
        const { value, place, change } = latest.current
        setLeaving((all) => all.filter((other) => other !== one))
        const index = value.indexOf(one)
        if (index < 0) return
        const rest = value.filter((other) => other !== one)
        const next = index < place ? place - 1 : place
        // Another value may leave before this one is drawn.
        latest.current = { value: rest, place: next, change }
        setAt(next)
        change(rest)
        onNote?.({ kind: "removed", values: [one] })
      },
      still() ? 0 : 180,
    )
  }
  /** The value becomes text again, where it lies. */
  const open = (index: number) => {
    const rest = value.filter((_, other) => other !== index)
    // What was being typed is kept.
    const own = text.trim()
    const target = own && place <= index ? index + 1 : index
    if (own && !rest.includes(own)) rest.splice(Math.min(place, rest.length), 0, own)
    setText(value[index]!)
    change(rest)
    setAt(target)
    wantsFocus.current = true
  }

  const chip = (one: string, index: number) => {
    const isWrong = isValid !== undefined && !isValid(one)
    return (
      <span
        key={one}
        data-leaving={leaving.includes(one) ? "" : undefined}
        className="grid min-w-0 grid-cols-[1fr] transition-[grid-template-columns,opacity,margin] duration-180 ease-out data-leaving:me-[calc(var(--plate-inset)*-1)] data-leaving:grid-cols-[0fr] data-leaving:opacity-0 starting:grid-cols-[0fr] starting:opacity-0 motion-reduce:transition-none"
      >
        <span
          data-value={one}
          data-wrong={isWrong ? "" : undefined}
          className="nacre relative flex h-[calc(var(--control-height)-2*var(--plate-inset))] min-w-0 items-center rounded-md bg-plate text-sm transition-colors duration-200 data-wrong:bg-destructive/15 data-wrong:text-destructive motion-reduce:transition-none"
        >
          <button
            type="button"
            tabIndex={-1}
            disabled={disabled}
            aria-label={isWrong ? `${editLabel(one)}, ${invalidLabel}` : editLabel(one)}
            onClick={() => open(index)}
            className="flex h-full min-w-0 cursor-text items-center gap-1.5 ps-[calc(var(--control-padding)*0.75)] outline-hidden"
          >
            {isWrong && <TriangleAlertIcon className="size-[calc(var(--icon-size)*0.875)] shrink-0" />}
            <span dir="auto" className="truncate">
              {one}
            </span>
          </button>
          <button
            type="button"
            tabIndex={-1}
            disabled={disabled}
            aria-label={removeLabel(one)}
            onClick={() => remove(one)}
            className="grid h-full w-[calc(var(--control-height)*0.72)] shrink-0 cursor-default place-items-center rounded-md opacity-45 transition-opacity outline-hidden hover:opacity-100 motion-reduce:transition-none"
          >
            <XIcon className="size-[calc(var(--icon-size)*0.8)]" />
          </button>
        </span>
      </span>
    )
  }

  return (
    <div
      ref={smoothHeight}
      data-slot="values-input"
      onMouseDown={(event) => {
        if (disabled || (event.target as Element).closest("button, input")) return
        event.preventDefault()
        moveTo(value.length)
      }}
      className={cn(
        "well [--well:color-mix(in_srgb,var(--plate)_25%,transparent)] box-border min-h-(--control-height) w-full min-w-0 cursor-text overflow-clip rounded-lg has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-50 ",
        className,
      )}
    >
      <div
        ref={list}
        className="flex min-h-[calc(var(--control-height)-2px)] flex-wrap items-center gap-(--plate-inset) p-[calc(var(--plate-inset)-1px)]"
      >
        {value.slice(0, place).map((one, index) => chip(one, index))}
        <span
          key="typing"
          className="relative inline-grid h-[calc(var(--control-height)-2*var(--plate-inset))] min-w-0 items-center px-[calc(var(--control-padding)*0.5)] last:flex-1"
        >
          {/* It is as wide as its text. */}
          <span
            aria-hidden="true"
            className="invisible col-start-1 row-start-1 min-w-2 overflow-hidden text-base whitespace-pre md:text-sm"
          >
            {text || (value.length === 0 ? placeholder : "")}
          </span>
          <FieldPrimitive.Control
            id={id}
            name={name}
            disabled={disabled}
            aria-label={label}
            value={value.join(", ")}
            render={(props) => {
              const {
                name: fieldName,
                value: _,
                defaultValue: __,
                onChange: ___,
                ref,
                ...field
              } = props as React.ComponentProps<"input"> & { ref?: React.Ref<HTMLInputElement> }
              return (
                <>
                  <input
                    {...field}
                    ref={(element) => {
                      input.current = element
                      if (typeof ref === "function") ref(element)
                      else if (ref) ref.current = element
                    }}
                    value={text}
                    inputMode={inputMode}
                    autoCapitalize="off"
                    autoComplete="off"
                    spellCheck={false}
                    dir={text ? "auto" : undefined}
                    placeholder={value.length === 0 ? placeholder : undefined}
                    onChange={(event) => {
                      const typed = event.target.value
                      if (typed.search(separator) >= 0 && typed.trim()) add(typed)
                      else setText(typed.trimStart())
                    }}
                    onPaste={(event) => {
                      const pasted = event.clipboardData.getData("text")
                      if (pasted.trim().search(separator) < 0) return
                      event.preventDefault()
                      add(text + pasted)
                    }}
                    onBlur={(event) => {
                      field.onBlur?.(event)
                      const own = text.trim()
                      if (own) add(own)
                      setAt(value.length + (own && !value.includes(own) ? 1 : 0))
                    }}
                    onKeyDown={(event) => {
                      // Enter also ends a word in the keyboards of some languages.
                      if (event.nativeEvent.isComposing) return
                      const isStart = !text && place > 0
                      const isRtl = getComputedStyle(event.currentTarget.parentElement!).direction === "rtl"
                      const [back, forth] = isRtl ? ["ArrowRight", "ArrowLeft"] : ["ArrowLeft", "ArrowRight"]
                      if (event.key === "Enter" && text.trim()) {
                        event.preventDefault()
                        add(text)
                      } else if (event.key === "Backspace" && isStart) {
                        event.preventDefault()
                        open(place - 1)
                      } else if (event.key === back && isStart) {
                        event.preventDefault()
                        moveTo(place - 1)
                      } else if (event.key === forth && !text && place < value.length) {
                        event.preventDefault()
                        moveTo(place + 1)
                      }
                    }}
                    className="col-start-1 row-start-1 size-full min-w-0 bg-transparent text-base outline-hidden placeholder:text-muted-foreground md:text-sm"
                  />
                  {fieldName &&
                    value.map((one) => (
                      <input key={one} type="hidden" name={fieldName} value={one} disabled={field.disabled} />
                    ))}
                </>
              )
            }}
          />
        </span>
        {value.slice(place).map((one, index) => chip(one, index + place))}
      </div>
    </div>
  )
}

export { ValuesInput, type ValuesInputProps, type ValuesNote }
