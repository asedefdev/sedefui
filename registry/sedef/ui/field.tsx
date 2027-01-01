"use client"

import * as React from "react"
import { Field as FieldPrimitive } from "@base-ui/react/field"
import { Fieldset as FieldsetPrimitive } from "@base-ui/react/fieldset"
import { cn } from "cn"

import { CircleAlertIcon } from "@/registry/sedef/lib/icons"
import { smoothHeight, smoothPlate } from "@/registry/sedef/lib/motion"
import { Button, type ButtonProps } from "@/registry/sedef/ui/button"

/** A plain string className keeps these parts usable from React Server Components. */
type StyledProps<P> = Omit<P, "className"> & { className?: string }

/** Control and label side by side, with help text under the label. A control after its label sits at the end of the row, and the whole row can be pressed. */
const row =
  "[--gap:0.125rem] grid w-full grid-cols-[auto_1fr] content-start items-start gap-x-2.5 gap-y-(--gap) *:data-[slot=field-label]:self-center *:data-[slot=field-description]:col-start-2 *:data-[slot=field-error]:col-start-2 has-[>[data-slot=field-label]:first-child]:grid-cols-[1fr_auto] has-[>[data-slot=field-label]:first-child]:*:data-[slot=field-description]:col-start-1 has-[>[data-slot=field-label]:first-child]:*:data-[slot=field-error]:col-start-1 has-[>[data-slot=field-label]:first-child]:relative has-[>[data-slot=field-label]:first-child]:*:data-[slot=field-label]:before:absolute has-[>[data-slot=field-label]:first-child]:*:data-[slot=field-label]:before:inset-0 has-[>[data-slot=field-label]:first-child]:[&>[role]]:z-1 has-[>[data-slot=field-label]:first-child]:[&_:is(a,button)]:relative has-[>[data-slot=field-label]:first-child]:[&_:is(a,button)]:z-1"
/** A choice on its bed. Its name covers the row, so the whole row can be pressed. Checked rows that touch lie on one plate. */
const choice = [
  "group/choice relative grid min-h-(--row-height) w-full grid-cols-[minmax(0,1fr)_auto] content-center items-center gap-x-3 rounded-lg px-[calc(var(--control-padding)-0.125rem)] py-[calc(var(--space-item)*0.75)] transition-shadow duration-200 has-focus-visible:ring-2 has-focus-visible:ring-ring motion-reduce:transition-none",
  "[&>[role]]:z-1 [&>[role]]:col-start-2 [&>[role]]:row-span-2 [&>[role]]:row-start-1 *:data-[slot=field-label]:w-auto *:data-[slot=field-label]:before:absolute *:data-[slot=field-label]:before:inset-0 has-[>[role=checkbox][data-unchecked]]:*:data-[slot=field-label]:text-muted-foreground [&_:is(a,button)]:relative [&_:is(a,button)]:z-1",
  "before:absolute before:inset-0 before:-z-1 before:rounded-lg before:bg-plate before:opacity-0 before:transition-[opacity,border-radius] before:duration-200 motion-reduce:before:transition-none has-[>[role=checkbox][data-checked]]:before:opacity-100 has-[+[data-slot=field-item]>[role=checkbox][data-checked]]:before:rounded-b-none [[data-slot=field-item]:has(>[role=checkbox][data-checked])+&]:before:rounded-t-none",
].join(" ")
const Choices = React.createContext(false)

type FieldProps = StyledProps<FieldPrimitive.Root.Props> & {
  /** "horizontal" puts a Checkbox or Switch next to its label. */
  orientation?: "vertical" | "horizontal"
}

/** Groups the parts and wires their ids. Takes name, invalid, disabled and validate. Use orientation="horizontal" for a Checkbox or Switch. */
function Field({ className, orientation = "vertical", ...props }: FieldProps) {
  return (
    <FieldPrimitive.Root
      ref={smoothHeight}
      data-slot="field"
      className={cn(
        orientation === "horizontal" ? row : "[--gap:var(--space-item)] flex w-full flex-col gap-(--gap) *:shrink-0",
        className,
      )}
      {...props}
    />
  )
}

/** One choice of a group: a RadioGroupItem or Checkbox with its FieldLabel. */
function FieldItem({ className, ...props }: StyledProps<FieldPrimitive.Item.Props>) {
  const isOnBed = React.useContext(Choices)
  return <FieldPrimitive.Item data-slot="field-item" className={cn(isOnBed ? choice : row, className)} {...props} />
}

/** The bed that a group of choices lies on. The plate goes to the one that is chosen. */
function FieldChoices({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-choices"
      className={cn(
        "relative isolate flex w-full flex-col rounded-[calc(var(--radius)+var(--plate-inset))] bg-bed p-(--plate-inset)",
        className,
      )}
      {...props}
    >
      <span
        ref={smoothPlate}
        aria-hidden="true"
        data-under="[data-slot=field-item]:has(>[role=radio][data-checked])"
        className="nacre absolute -z-1 rounded-lg bg-plate opacity-0 shadow-raised transition-opacity duration-200 data-on:opacity-100 motion-reduce:transition-none"
      />
      <Choices.Provider value={true}>{children}</Choices.Provider>
    </div>
  )
}

/** Groups related controls. Pass render={<RadioGroup />} to make it the radio group. */
function FieldSet({ className, ...props }: StyledProps<FieldsetPrimitive.Root.Props>) {
  return (
    <FieldsetPrimitive.Root
      data-slot="field-set"
      className={cn("[--gap:var(--space-item)] flex w-full min-w-0 flex-col gap-(--gap)", className)}
      {...props}
    />
  )
}

/** Names the FieldSet. Required in every FieldSet. */
function FieldLegend({ className, ...props }: StyledProps<FieldsetPrimitive.Legend.Props>) {
  return (
    <FieldsetPrimitive.Legend
      data-slot="field-legend"
      className={cn(
        "text-sm leading-snug font-medium text-foreground transition data-disabled:opacity-50 motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  )
}

/** The visible name of the control. Clicking it focuses the control. */
function FieldLabel({ className, ...props }: StyledProps<FieldPrimitive.Label.Props>) {
  return (
    <FieldPrimitive.Label
      data-slot="field-label"
      className={cn(
        "w-fit text-sm leading-snug font-medium text-foreground transition data-disabled:opacity-50 motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  )
}

/** Help text, read out together with the control. */
function FieldDescription({ className, ...props }: StyledProps<FieldPrimitive.Description.Props>) {
  return (
    <FieldPrimitive.Description
      data-slot="field-description"
      // An error that follows takes its place. It is still read out with the control.
      className={cn(
        "text-sm text-muted-foreground transition-opacity duration-200 has-[+[data-slot=field-error]]:h-0 has-[+[data-slot=field-error]]:overflow-hidden has-[+[data-slot=field-error]]:opacity-0 motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  )
}

/** The words say what is wrong, and the mark in front of them where. The control keeps its color. */
function FieldError({ className, ...props }: StyledProps<FieldPrimitive.Error.Props>) {
  return (
    <FieldPrimitive.Error
      data-slot="field-error"
      className={cn(
        "flex min-w-0 items-start gap-1.5 text-sm text-foreground transition [[data-slot=field-description]+&]:-mt-(--gap) data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none",
        className,
      )}
      render={({ children, ...rest }) => (
        <div {...rest}>
          <span className="flex h-lh shrink-0 items-center">
            <CircleAlertIcon className="size-(--icon-size) text-destructive" />
          </span>
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">{children}</div>
        </div>
      )}
      {...props}
    />
  )
}

/** Offers the right value next to the error. The focus goes to the control, where the value can still be changed. */
function FieldFix({ className, onClick, ...props }: ButtonProps) {
  return (
    <Button
      data-slot="field-fix"
      variant="outline"
      className={cn("-my-1 rounded-md px-2.5 [--height:var(--control-height-xs)]", className)}
      onClick={(event) => {
        event.currentTarget
          .closest("[data-slot=field]")
          ?.querySelector<HTMLElement>("input:not([aria-hidden=true]), textarea, [role=combobox]")
          ?.focus()
        onClick?.(event)
      }}
      {...props}
    />
  )
}

export { Field, FieldChoices, FieldDescription, FieldError, FieldFix, FieldItem, FieldLabel, FieldLegend, FieldSet }
