import { Radio as RadioPrimitive } from "@base-ui/react/radio"
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group"
import { cn } from "cn"

/** A plain string className keeps these parts usable from React Server Components. */
type StyledProps<P> = Omit<P, "className"> & { className?: string }

/** Holds the value. Control it with value and onValueChange. Pass it to FieldSet as render, so the legend names it. */
function RadioGroup({ className, ...props }: StyledProps<RadioGroupPrimitive.Props>) {
  return (
    <RadioGroupPrimitive
      data-slot="radio-group"
      className={cn("flex w-full flex-col gap-[calc(var(--space-item)*1.5)]", className)}
      {...props}
    />
  )
}

/** One round button. Put it in a FieldItem with a FieldLabel, and the items in FieldChoices. */
function RadioGroupItem({ className, ...props }: StyledProps<RadioPrimitive.Root.Props>) {
  return (
    <RadioPrimitive.Root
      data-slot="radio-group-item"
      className={cn(
        // after: widens the pointer target to 24 pixels.
        "relative flex size-(--mark-size) shrink-0 items-center justify-center rounded-full border border-(--edge) bg-foreground/16 transition duration-200 outline-hidden after:absolute after:-inset-1.5 group-hover/choice:bg-foreground/24 hover:bg-foreground/24 data-checked:bg-foreground/10 aria-invalid:border-(--edge-invalid) [&:not([data-slot=field-choices]_*)]:focus-visible:border-ring [&:not([data-slot=field-choices]_*)]:focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:cursor-not-allowed data-disabled:opacity-50 motion-reduce:transition-none",
        className,
      )}
      {...props}
    >
      <RadioPrimitive.Indicator
        data-slot="radio-group-indicator"
        keepMounted
        className="nacre-toggle [--nacre:var(--nacre-on-ink)] absolute inset-[calc(0.25rem-1px)] scale-40 rounded-full bg-brand opacity-0 transition duration-200 data-checked:scale-100 data-checked:opacity-100 motion-reduce:transition-none"
      />
    </RadioPrimitive.Root>
  )
}

export { RadioGroup, RadioGroupItem }
