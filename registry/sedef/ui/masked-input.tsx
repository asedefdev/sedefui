"use client"

import * as React from "react"
import { cn } from "cn"

import { CheckIcon } from "@/registry/sedef/lib/icons"
import { isValueCharacter, layInto, type Mask } from "@/registry/sedef/lib/masks"
import { passLight, smoothText } from "@/registry/sedef/lib/motion"
import { ShapedInput } from "@/registry/sedef/lib/shaped-input"
import { useFieldValue } from "@/registry/sedef/lib/use-field-value"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/registry/sedef/ui/field"

interface MaskedInputLabels {
  /** Counts what is still to come, such as "4 left". */
  left: (many: number) => string
  /** Said when somebody leaves it before it is complete, such as "4 are missing". */
  missing: (many: number) => string
  /** Said when it is complete and wrong, such as "A digit is wrong, or two are swapped". */
  wrong: string
  /** Said when it is complete and right, such as "The check digits are right". */
  right: string
}

type MaskedInputProps = {
  label: string
  /** From lib/masks: ibanMask("TR"), turkishMobileMask, turkishIdentityMask, or digitsMask("000 000") for a shape of your own. */
  mask: Mask
  /** Without the marks of the shape, such as "DE89370400440532013000". The form gets the same. */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Such as "en". It names the country of a number. */
  locale: string
  labels: MaskedInputLabels
  /** Stands beneath until the number is complete, such as "Paste it in any form". */
  help?: string
  /** What the app knows beyond the shape, such as "This account is closed". */
  error?: string
  /** Stands before it and is not typed, such as "+90". */
  lead?: string
  inputMode?: "numeric" | "text" | "tel"
  name?: string
  autoComplete?: string
  required?: boolean
  disabled?: boolean
  className?: string
}

const fade = "transition-opacity duration-200 motion-reduce:transition-none"

/** A number with a fixed shape. All of it is there from the start, and what is typed or pasted, in any form, falls into its places. */
function MaskedInput({
  label,
  mask,
  value: given,
  defaultValue,
  onValueChange,
  locale,
  labels,
  help,
  error,
  lead,
  inputMode = "numeric",
  name,
  autoComplete,
  required,
  disabled,
  className,
}: MaskedInputProps) {
  const bed = React.useRef<HTMLDivElement>(null)
  const [known, change] = useFieldValue(bed, given, defaultValue, onValueChange)
  const value = mask.clean(known ?? "")
  const [isLeft, setIsLeft] = React.useState(Boolean(value))
  const shape = mask.shape(value)
  const full = [...shape].filter(isValueCharacter).length
  const missing = full - value.length
  const text = layInto(value, shape)
  const isWrong = missing === 0 && mask.check?.(value) === false
  const isRight = missing === 0 && !isWrong && !error
  const problem = disabled
    ? undefined
    : (error ?? (isWrong ? labels.wrong : isLeft && value && missing > 0 ? labels.missing(missing) : undefined))
  React.useEffect(() => {
    if (isRight && bed.current?.contains(document.activeElement)) passLight(bed.current)
  }, [isRight])
  const code = mask.country?.(value)
  const country = code && new Intl.DisplayNames(locale, { type: "region" }).of(code)
  return (
    <Field data-slot="masked-input" name={name} invalid={Boolean(problem)} disabled={disabled} className={className}>
      <div className="flex items-baseline justify-between gap-3">
        <FieldLabel>{label}</FieldLabel>
        <span
          aria-hidden="true"
          className="relative grid shrink-0 items-center justify-items-end self-center text-xs text-muted-foreground *:col-start-1 *:row-start-1"
        >
          <span ref={smoothText} className={cn("tabular-nums", fade, (missing === 0 || !value) && "opacity-0")}>
            {labels.left(missing || 1)}
          </span>
          <CheckIcon
            className={cn("size-(--icon-size) text-success", fade, !isRight ? "opacity-0" : disabled && "opacity-50")}
          />
        </span>
      </div>
      {/* A number is read from left to right in every language. */}
      <div
        ref={bed}
        dir="ltr"
        className="nacre well relative isolate flex h-(--control-height) items-center gap-2 rounded-lg px-(--control-padding) text-base tabular-nums transition has-disabled:opacity-50 motion-reduce:transition-none max-sm:tracking-tighter md:text-sm"
      >
        {lead && <span className="text-muted-foreground">{lead}</span>}
        <span className="relative grid h-full min-w-0 flex-1 items-center *:col-start-1 *:row-start-1">
          <span aria-hidden="true" className="pointer-events-none overflow-hidden whitespace-pre">
            <span className="invisible">{text}</span>
            <span className="text-foreground/22">{shape.slice(text.length)}</span>
          </span>
          <ShapedInput
            text={text}
            value={value}
            isMeant={isValueCharacter}
            onText={(next) => {
              change(mask.clean(next))
              setIsLeft(false)
            }}
            onBlur={() => setIsLeft(true)}
            inputMode={inputMode}
            autoComplete={autoComplete}
            autoCapitalize="characters"
            spellCheck={false}
            required={required}
            className="h-full w-full min-w-0 bg-transparent text-foreground outline-hidden"
          />
        </span>
      </div>
      <FieldDescription>
        <span ref={smoothText}>{isRight ? [country, labels.right].filter(Boolean).join(". ") : (country ?? help)}</span>
      </FieldDescription>
      {problem ? <FieldError match>{problem}</FieldError> : <FieldError />}
    </Field>
  )
}

export { type Mask, MaskedInput, type MaskedInputLabels, type MaskedInputProps }
