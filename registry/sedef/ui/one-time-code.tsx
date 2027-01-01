"use client"

import * as React from "react"
import { OTPField as CodePrimitive } from "@base-ui/react/otp-field"
import { cn } from "cn"

import { CheckIcon, CircleAlertIcon } from "@/registry/sedef/lib/icons"
import { passLight, smoothText } from "@/registry/sedef/lib/motion"
import { Plate } from "@/registry/sedef/lib/plate"
import { useNow } from "@/registry/sedef/lib/use-now"
import { Button } from "@/registry/sedef/ui/button"

interface OneTimeCodeLabels {
  /** Names each place, such as "Digit 2 of 6". */
  digit: (place: number, of: number) => string
  /** Such as "It is checked when it is complete". */
  help: string
  checking: string
  /** Such as "That code was not right. 2 tries left". tries is what was passed. */
  wrong: (tries: number | undefined) => string
  /** Said when no try is left, such as "That was the last try. Ask for a new code". */
  locked: string
  /** Said when it could not be checked at all, such as "No connection. Press Enter to try again". */
  failed: string
  /** Such as "Right. You are in". */
  right: string
  /** Asks for another code. */
  resend: string
  /** Such as "New code in 0:24". */
  resendIn: (time: string) => string
}

type OneTimeCodeProps = {
  /** Names it, such as "Code from your phone". */
  label: string
  /** How many digits stand together. */
  groups?: readonly number[]
  /** Says whether the code is right. It is asked as soon as the code is complete. When the promise is rejected, the code stays and Enter asks again. */
  onCheck: (code: string) => Promise<boolean>
  /** How many tries are left, as the server says. With 0 nothing more can be typed. */
  tries?: number
  /** Sends another code. Without it there is no button. */
  onResend?: () => void
  /** When another one can be asked for, in milliseconds as Date.now() counts them. The button counts down to it. */
  resendAt?: number
  labels: OneTimeCodeLabels
  name?: string
  autoFocus?: boolean
  disabled?: boolean
  className?: string
}

const fade = "transition-opacity duration-200 motion-reduce:transition-none"

/** A code from the phone. It lies on one bed in groups, the plate waits where the next digit goes, and it is checked when it is complete. */
function OneTimeCode({
  label,
  groups = [3, 3],
  onCheck,
  tries,
  onResend,
  resendAt,
  labels,
  name,
  autoFocus,
  disabled = false,
  className,
}: OneTimeCodeProps) {
  const length = groups.reduce((sum, one) => sum + one, 0)
  const id = React.useId()
  const bed = React.useRef<HTMLDivElement>(null)
  const [code, setCode] = React.useState("")
  const [at, setAt] = React.useState<number>()
  const [state, setState] = React.useState<"typing" | "checking" | "wrong" | "failed" | "right">("typing")
  /** The last one was wrong. It is said until the next one is complete. */
  const [wasWrong, setWasWrong] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])
  // On a page that comes from the server, the first place may have the focus before React is there to hear of it.
  React.useEffect(() => {
    const own = Array.from(bed.current?.querySelectorAll("input") ?? []).indexOf(
      document.activeElement as HTMLInputElement,
    )
    if (own >= 0) setAt(own)
  }, [])

  // Once the time has come, nothing counts any more.
  const [isDue, setIsDue] = React.useState<number>()
  const now = useNow(resendAt !== undefined && isDue !== resendAt ? 1000 : undefined)
  const rest = resendAt === undefined || isDue === resendAt ? 0 : now && Math.max(0, Math.ceil((resendAt - now) / 1000))
  if (resendAt !== undefined && rest === 0 && isDue !== resendAt) setIsDue(resendAt)

  const isLocked = tries === 0 && state !== "right"
  const isStill = state === "checking" || state === "wrong" || state === "right"
  const run = async (value: string) => {
    setState("checking")
    let isRight
    try {
      isRight = await onCheck(value)
    } catch (error) {
      console.error(error)
      return setState("failed")
    }
    setWasWrong(!isRight)
    setState(isRight ? "right" : "wrong")
    if (isRight) {
      if (bed.current) passLight(bed.current)
      return
    }
    // Long enough to compare it with the phone.
    timer.current = setTimeout(() => {
      setCode("")
      setState("typing")
      const field = bed.current
      requestAnimationFrame(() => field?.querySelector("input")?.focus())
    }, 900)
  }
  const isBad = state === "failed" || state === "wrong" || (state === "typing" && wasWrong) || isLocked
  const words =
    state === "checking" || state === "failed" || state === "right"
      ? labels[state]
      : isLocked
        ? labels.locked
        : wasWrong
          ? labels.wrong(tries)
          : labels.help
  return (
    <div
      data-slot="one-time-code"
      className={cn("flex w-full min-w-0 flex-col gap-(--space-stack) text-sm", className)}
    >
      <CodePrimitive.Root
        ref={bed}
        length={length}
        name={name}
        aria-label={label}
        value={code}
        disabled={disabled || isLocked}
        readOnly={isStill}
        onValueChange={(value) => {
          setCode(value)
          setState("typing")
        }}
        onValueComplete={(value) => void run(value)}
        onKeyDown={(event) => {
          if (event.key !== "Enter" || state !== "failed" || code.length < length) return
          event.preventDefault()
          void run(code)
        }}
        // Digits are read from left to right in every language.
        dir="ltr"
        data-busy={state === "checking" ? "" : undefined}
        // As wide as the fields around it, until the digits would stand too far apart.
        style={{ maxWidth: `calc(var(--control-height) * ${length * 1.85})` }}
        className="nacre nacre-wait relative isolate flex w-full gap-1 rounded-2xl bg-bed p-(--plate-inset) transition-opacity duration-200 data-disabled:opacity-50 motion-reduce:transition-none"
      >
        <Plate under="input[data-checked]" />
        <span id={id} hidden>
          {labels.digit(1, length)}
        </span>
        {groups.map((many, group) => (
          <React.Fragment key={group}>
            {group > 0 && (
              <span aria-hidden="true" className="mx-1 h-0.5 w-2 shrink-0 self-center rounded-full bg-foreground/20" />
            )}
            {Array.from({ length: many }, (_, index) => {
              const own = groups.slice(0, group).reduce((sum, one) => sum + one, index)
              return (
                <CodePrimitive.Input
                  key={own}
                  // Base UI takes the name of the first place only from another element.
                  {...(own === 0 ? { "aria-labelledby": id } : { "aria-label": labels.digit(own + 1, length) })}
                  placeholder="0"
                  // oxlint-disable-next-line jsx-a11y/no-autofocus -- the app asks for it, on a page that is there for this code
                  autoFocus={autoFocus && own === 0}
                  data-checked={at === own && (state === "typing" || state === "failed") ? "" : undefined}
                  onFocus={() => setAt(own)}
                  onBlur={() => setAt(undefined)}
                  className={cn(
                    "h-[calc(var(--control-height)+0.75rem)] w-8 min-w-0 flex-1 rounded-[calc(var(--radius)+0.25rem)] bg-transparent text-center text-xl font-medium text-foreground tabular-nums caret-transparent outline-hidden transition-[color,opacity] duration-200 selection:bg-transparent placeholder:text-foreground/25 motion-reduce:transition-none",
                    state === "wrong" && "opacity-45",
                  )}
                />
              )
            })}
          </React.Fragment>
        ))}
      </CodePrimitive.Root>
      <div className="flex min-h-(--control-height-sm) flex-wrap items-start justify-between gap-x-3 gap-y-1">
        <p
          role="status"
          className="flex min-w-0 flex-1 basis-48 items-start gap-2 pt-[calc((var(--control-height-sm)-1lh)/2)] text-muted-foreground"
        >
          <span
            aria-hidden="true"
            className="relative grid h-lh w-(--icon-size) shrink-0 items-center *:col-start-1 *:row-start-1 *:size-(--icon-size)"
          >
            <CheckIcon className={cn("text-success", fade, state !== "right" && "opacity-0")} />
            <CircleAlertIcon className={cn("text-destructive", fade, !isBad && "opacity-0")} />
            <span
              className={cn(
                "m-auto size-1.5! rounded-full bg-foreground/25",
                fade,
                (isBad || state === "right") && "opacity-0",
              )}
            />
          </span>
          <span ref={smoothText} className="min-w-0 text-pretty tabular-nums">
            {words}
          </span>
        </p>
        {onResend && (
          <Button
            variant="ghost"
            size="sm"
            disabled={rest !== 0 || state === "right" || disabled}
            className="-me-3 min-w-[min(9rem,60vw)] justify-end max-sm:-ms-3 max-sm:justify-start"
            onClick={() => {
              clearTimeout(timer.current)
              setCode("")
              setState("typing")
              setWasWrong(false)
              onResend()
            }}
          >
            <span ref={smoothText} className="tabular-nums">
              {rest ? labels.resendIn(`${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, "0")}`) : labels.resend}
            </span>
          </Button>
        )}
      </div>
    </div>
  )
}

export { OneTimeCode, type OneTimeCodeLabels, type OneTimeCodeProps }
