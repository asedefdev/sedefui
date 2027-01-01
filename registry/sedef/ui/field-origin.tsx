"use client"

import * as React from "react"
import { Field as FieldPrimitive } from "@base-ui/react/field"
import { cn } from "cn"

import type { OriginState } from "@/registry/sedef/lib/field-origins"
import { BotIcon, CheckIcon, TriangleAlertIcon, UndoIcon, UserIcon } from "@/registry/sedef/lib/icons"
import { smoothText } from "@/registry/sedef/lib/motion"
import { Button } from "@/registry/sedef/ui/button"

const Origin = React.createContext<{
  state: OriginState | undefined
  stateLabel: string | undefined
  needsReview: boolean
  focusControl: () => void
} | null>(null)

function useOrigin() {
  const origin = React.useContext(Origin)
  if (!origin) throw new Error("The parts of FieldOrigin must be inside it.")
  return origin
}

type FieldOriginProps = React.ComponentProps<"div"> & {
  /** Nothing as long as no agent has touched the field. Keep FieldOrigin around the control even then, so that the control stays the same. */
  state: OriginState | undefined
  /** Says the state in words, such as "Suggested by an agent". */
  stateLabel: string | undefined
  /** The agent is not sure, or the field matters too much to accept it with the rest. */
  needsReview?: boolean
}

/** What an agent wrote stands on the color of the brand until a person has looked. */
const proposed =
  "[&_:is([data-slot=input],[data-slot=textarea],[data-slot=select-trigger],[data-slot=combobox-input],[data-slot=date-picker],[data-slot=month-picker],[data-slot=number-field],[data-slot=time-field-bed],[data-slot=values-input])]:duration-200 data-[agent-mark=on]:[&_:is([data-slot=input],[data-slot=textarea],[data-slot=select-trigger],[data-slot=combobox-input],[data-slot=date-picker],[data-slot=month-picker],[data-slot=number-field],[data-slot=time-field-bed],[data-slot=values-input])]:bg-brand/14"

/** Goes around the control in a Field, and carries the agent mark until a person has looked. */
function FieldOrigin({ className, state, stateLabel, needsReview = false, ...props }: FieldOriginProps) {
  const root = React.useRef<HTMLDivElement>(null)
  // The first thing in the origin that takes the focus is the control itself.
  const focusControl = () =>
    root.current
      ?.querySelector<HTMLElement>(
        "input:not([type=hidden], [aria-hidden=true]), textarea, select, button, [tabindex='0']",
      )
      ?.focus()
  return (
    <Origin value={{ state, stateLabel, needsReview: needsReview && state === "suggested", focusControl }}>
      <div
        ref={root}
        data-slot="field-origin"
        data-state={state}
        data-needs-review={needsReview && state === "suggested" ? "" : undefined}
        data-agent-mark={state === "suggested" ? "on" : "off"}
        className={cn("flex min-w-0 flex-wrap items-start gap-x-3 gap-y-1.5 *:basis-full", proposed, className)}
        {...props}
      />
    </Origin>
  )
}

type FieldOriginSourceProps = Omit<FieldPrimitive.Description.Props, "className"> & {
  className?: string
  /** Leads to the place the value was taken from. */
  href?: string
}

/** Where the value comes from. Together with the state it describes the control. It steps back once the value is a person's own. */
function FieldOriginSource({ className, href, children, ...props }: FieldOriginSourceProps) {
  const { state, stateLabel, needsReview } = useOrigin()
  const own = state === "edited" || state === "reverted"
  const icon =
    "col-start-1 row-start-1 size-[calc(var(--icon-size)*0.75)] opacity-0 transition-opacity motion-reduce:transition-none"
  return (
    <FieldPrimitive.Description
      data-slot="field-origin-source"
      className={cn(
        "flex min-h-(--control-height-xs) min-w-0 flex-1 basis-40! items-start gap-1.5 pt-1 text-xs text-muted-foreground",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        data-tone={needsReview ? "review" : state === "suggested" ? "agent" : undefined}
        className="-mt-px grid size-(--mark-size) shrink-0 place-items-center rounded-full bg-foreground/8 text-muted-foreground transition-colors duration-200 data-[tone=agent]:bg-brand data-[tone=agent]:text-brand-foreground data-[tone=review]:bg-warning data-[tone=review]:text-background motion-reduce:transition-none"
      >
        <BotIcon className={cn(icon, !own && !needsReview && "opacity-100")} />
        <UserIcon className={cn(icon, own && "opacity-100")} />
        <TriangleAlertIcon className={cn(icon, needsReview && "opacity-100")} />
      </span>
      <span className="min-w-0 wrap-anywhere">
        <span ref={smoothText} className="font-medium text-foreground">
          {stateLabel}
        </span>
        <span
          data-own={own ? "" : undefined}
          className="transition-[opacity,visibility] data-own:invisible data-own:opacity-0 motion-reduce:transition-none"
        >
          {" · "}
          {href ? (
            <a
              href={href}
              className="rounded-sm underline decoration-foreground/20 underline-offset-3 transition outline-hidden hover:text-foreground hover:decoration-current focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none"
            >
              {children}
            </a>
          ) : (
            children
          )}
        </span>
      </span>
    </FieldPrimitive.Description>
  )
}

interface FieldOriginActionsProps {
  className?: string
  acceptLabel: string
  revertLabel: string
  onAccept: () => void
  /** Brings back the value from before the agent. */
  onRevert: () => void
}

const small = "[--height:var(--control-height-xs)] gap-1 rounded-md px-2 text-xs"

/** They keep their place when they are no longer needed, so the form does not move. */
function FieldOriginActions({ className, acceptLabel, revertLabel, onAccept, onRevert }: FieldOriginActionsProps) {
  const { state, focusControl } = useOrigin()
  const then = (act: () => void) => () => {
    focusControl()
    act()
  }
  return (
    <div
      data-slot="field-origin-actions"
      inert={state !== "suggested"}
      className={cn(
        "-me-1 flex max-w-full shrink-0 basis-auto! flex-wrap gap-0.5 transition-opacity duration-200 inert:opacity-0 motion-reduce:transition-none",
        className,
      )}
    >
      <Button variant="ghost" size="sm" className={small} onClick={then(onAccept)}>
        <CheckIcon className="size-[calc(var(--icon-size)*0.875)]" />
        {acceptLabel}
      </Button>
      <Button variant="ghost" size="sm" className={small} onClick={then(onRevert)}>
        <UndoIcon className="size-[calc(var(--icon-size)*0.875)]" />
        {revertLabel}
      </Button>
    </div>
  )
}

type FieldOriginLaterProps = React.ComponentProps<"div"> & {
  takeLabel: string
  onTake: () => void
  dismissLabel: string
  onDismiss: () => void
}

/** A proposal that came after the person had decided. The children say what it is. It changes nothing until it is taken. */
function FieldOriginLater({
  className,
  takeLabel,
  onTake,
  dismissLabel,
  onDismiss,
  children,
  ...props
}: FieldOriginLaterProps) {
  const { focusControl } = useOrigin()
  const then = (act: () => void) => () => {
    focusControl()
    act()
  }
  return (
    <div
      data-slot="field-origin-later"
      className={cn(
        "flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 rounded-lg bg-foreground/5 py-1 ps-3 pe-1 text-xs",
        className,
      )}
      {...props}
    >
      <p className="min-w-0 flex-1 basis-32 py-0.5 wrap-anywhere">{children}</p>
      <div className="flex max-w-full shrink-0 flex-wrap gap-0.5">
        <Button variant="ghost" size="sm" className={small} onClick={then(onTake)}>
          {takeLabel}
        </Button>
        <Button variant="ghost" size="sm" className={small} onClick={then(onDismiss)}>
          {dismissLabel}
        </Button>
      </div>
    </div>
  )
}

type FieldOriginSummaryProps = React.ComponentProps<"div"> & {
  /** How many fields nobody has looked at. The action goes away at 0. */
  count: number
  /** Such as accepting the rest. */
  action?: { label: string; onClick: () => void }
}

/** Says at the top of a form how much is left to look at. Screen readers hear it when its text changes. */
function FieldOriginSummary({ className, count, action, children, ...props }: FieldOriginSummaryProps) {
  const root = React.useRef<HTMLDivElement>(null)
  const open = count > 0
  return (
    <div
      ref={root}
      tabIndex={-1}
      data-slot="field-origin-summary"
      data-agent-mark={open ? "on" : "off"}
      className={cn(
        "group/summary flex min-h-[calc(var(--control-height)+0.75rem)] min-w-0 flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-foreground/4 px-[calc(var(--space-item)+0.125rem)] py-1.5 text-sm transition-colors duration-200 outline-hidden data-[agent-mark=on]:bg-brand/10 motion-reduce:transition-none",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className="grid size-[calc(var(--mark-size)+0.5rem)] shrink-0 place-items-center rounded-full bg-foreground/8 text-muted-foreground transition-colors duration-200 group-data-[agent-mark=on]/summary:bg-brand group-data-[agent-mark=on]/summary:text-brand-foreground motion-reduce:transition-none"
      >
        <BotIcon className="size-(--icon-size)" />
      </span>
      <p ref={smoothText} role="status" className="min-w-0 flex-1 basis-40 font-medium wrap-anywhere">
        {children}
      </p>
      {action && (
        <Button
          variant="outline"
          size="sm"
          inert={!open}
          className="inert:opacity-0"
          onClick={() => {
            root.current?.focus()
            action.onClick()
          }}
        >
          {action.label}
        </Button>
      )}
    </div>
  )
}

export { FieldOrigin, FieldOriginActions, FieldOriginLater, FieldOriginSource, FieldOriginSummary, type OriginState }
