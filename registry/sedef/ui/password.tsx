"use client"

import * as React from "react"
import { PasswordFieldPreview as PasswordPrimitive } from "@base-ui/react/password-field"
import { cn } from "cn"

import { CheckIcon, EyeIcon, EyeOffIcon } from "@/registry/sedef/lib/icons"
import { smoothText } from "@/registry/sedef/lib/motion"
import { useFieldValue } from "@/registry/sedef/lib/use-field-value"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/registry/sedef/ui/field"

/** Something a new password needs. */
interface PasswordRule {
  /** Such as "12 characters". */
  name: string
  isMet: (password: string) => boolean
}

interface PasswordLabels {
  /** Names the button that shows it, such as "Show the password". */
  show: string
  /** Names the button that covers it again. */
  hide: string
  /** Such as "Caps Lock is on". */
  capsLock: string
}
interface PasswordRuleLabels {
  /** Stands over the rules before anything is typed, such as "It needs". */
  needs: string
  /** Such as "2 still missing". */
  missing: (many: number) => string
  /** Such as "Good. Nothing is missing". */
  met: string
  /** Read out after a rule that is met. */
  ruleMet: string
  /** Read out after a rule that is not met. */
  ruleMissing: string
}

type PasswordProps = {
  label: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Such as "Your name does not have to be in it". The rules take its place. */
  help?: string
  /** Such as "That is not the password. 3 tries left". */
  error?: string
  /** Tells a password manager whether to fill one in or to make one. */
  autoComplete?: "current-password" | "new-password"
  /** Stands at the end of the line with the label, such as a link for those who forgot it. */
  aside?: React.ReactNode
  autoFocus?: boolean
  name?: string
  required?: boolean
  disabled?: boolean
  className?: string
} & (
  | {
      /** What a new one needs. */
      rules: PasswordRule[]
      labels: PasswordLabels & PasswordRuleLabels
    }
  | { rules?: undefined; labels: PasswordLabels }
)

const quiet = "duration-200 motion-reduce:transition-none"

/** A password. Its rules are said before it is typed, and each is ticked as it is met. It covers itself again when it is left. */
function Password({
  label,
  value: given,
  defaultValue = "",
  onValueChange,
  help,
  error,
  autoComplete = "current-password",
  aside,
  autoFocus,
  name,
  required,
  disabled,
  className,
  rules,
  labels,
}: PasswordProps) {
  const bed = React.useRef<HTMLDivElement>(null)
  const [known, change] = useFieldValue(bed, given, defaultValue, onValueChange)
  const value = known ?? ""
  const [isShown, setIsShown] = React.useState(false)
  const [isCaps, setIsCaps] = React.useState(false)
  const missing = rules?.filter((one) => !one.isMet(value)).length ?? 0
  return (
    <Field data-slot="password" name={name} invalid={Boolean(error)} disabled={disabled} className={className}>
      <PasswordPrimitive.Root revealed={isShown} onRevealedChange={setIsShown} disabled={disabled}>
        <div className="flex items-baseline justify-between gap-3">
          <FieldLabel>{label}</FieldLabel>
          {aside && <div className="min-w-0 text-end text-sm">{aside}</div>}
        </div>
        <PasswordPrimitive.Group
          ref={bed}
          onBlur={(event) => {
            if (event.currentTarget.contains(event.relatedTarget)) return
            setIsShown(false)
            setIsCaps(false)
          }}
          className="well flex h-(--control-height) items-center rounded-lg ps-(--control-padding) pe-0.5 transition has-[input:disabled]:opacity-50 motion-reduce:transition-none"
        >
          <PasswordPrimitive.Input
            autoComplete={autoComplete}
            // oxlint-disable-next-line jsx-a11y/no-autofocus -- the app asks for it, on a page that is there for this field
            autoFocus={autoFocus}
            required={required}
            value={value}
            onChange={(event) => change(event.target.value)}
            onKeyDown={(event) => setIsCaps(event.getModifierState("CapsLock"))}
            onKeyUp={(event) => setIsCaps(event.getModifierState("CapsLock"))}
            className="h-full w-0 min-w-0 flex-1 bg-transparent text-base text-foreground outline-hidden md:text-sm"
          />
          <span
            role="status"
            className={cn(
              "pointer-events-none px-2 text-xs whitespace-nowrap text-muted-foreground transition-opacity",
              quiet,
              !isCaps && "opacity-0",
            )}
          >
            {isCaps ? labels.capsLock : ""}
          </span>
          <PasswordPrimitive.Toggle
            aria-label={isShown ? labels.hide : labels.show}
            className="grid size-[calc(var(--control-height)-0.375rem)] shrink-0 cursor-default place-items-center rounded-full text-muted-foreground transition-colors duration-200 outline-hidden *:col-start-1 *:row-start-1 *:size-(--icon-size) hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
          >
            {/* The eye opens. */}
            <EyeIcon className={cn("transition", quiet, !isShown && "scale-y-0 opacity-0")} />
            <EyeOffIcon className={cn("transition", quiet, isShown && "opacity-0")} />
          </PasswordPrimitive.Toggle>
        </PasswordPrimitive.Group>
      </PasswordPrimitive.Root>
      {rules ? (
        <FieldDescription render={<div />}>
          <span ref={smoothText} className="text-foreground tabular-nums">
            {value === "" ? labels.needs : missing ? labels.missing(missing) : labels.met}
          </span>
          <ul className="mt-1.5 grid gap-x-4 gap-y-1 sm:grid-cols-2">
            {rules.map((one) => {
              const isMet = one.isMet(value)
              return (
                <li
                  key={one.name}
                  className={cn("flex items-start gap-2 transition-colors", quiet, isMet && "text-foreground")}
                >
                  <span aria-hidden="true" className="relative grid h-lh w-4 shrink-0 place-items-center">
                    <span
                      className={cn("size-1.5 rounded-full bg-foreground/25 transition", quiet, isMet && "scale-0")}
                    />
                    <CheckIcon
                      strokeWidth={2.5}
                      className={cn(
                        "absolute size-4 transition-[stroke-dashoffset,opacity] duration-300 [stroke-dasharray:24] motion-reduce:transition-none",
                        isMet ? "[stroke-dashoffset:0]" : "opacity-0 [stroke-dashoffset:24]",
                      )}
                    />
                  </span>
                  <span className="min-w-0 text-pretty">
                    {one.name}
                    <span className="sr-only">{`, ${isMet ? labels.ruleMet : labels.ruleMissing}`}</span>
                  </span>
                </li>
              )
            })}
          </ul>
        </FieldDescription>
      ) : (
        help && <FieldDescription>{help}</FieldDescription>
      )}
      {error ? <FieldError match>{error}</FieldError> : <FieldError />}
    </Field>
  )
}

export { Password, type PasswordLabels, type PasswordProps, type PasswordRule, type PasswordRuleLabels }
