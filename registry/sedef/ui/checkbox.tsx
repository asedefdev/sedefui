import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"
import { cn } from "cn"

import { CheckIcon, MinusIcon } from "@/registry/sedef/lib/icons"

/** A plain string className keeps these parts usable from React Server Components. */
type StyledProps<P> = Omit<P, "className"> & { className?: string }

/** The box. Use checked and onCheckedChange to control it, and indeterminate for a partly selected list. */
function Checkbox({ className, ...props }: StyledProps<CheckboxPrimitive.Root.Props>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        // after: widens the pointer target to 24 pixels.
        "group/checkbox relative flex size-(--mark-size) shrink-0 items-center justify-center rounded-sm border border-(--edge) bg-foreground/16 text-brand-foreground transition duration-200 outline-hidden after:absolute after:-inset-1.5 group-hover/choice:bg-foreground/24 hover:bg-foreground/24 aria-invalid:border-(--edge-invalid) [&:not([data-slot=field-choices]_*)]:focus-visible:border-ring [&:not([data-slot=field-choices]_*)]:focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:cursor-not-allowed data-disabled:opacity-50 motion-reduce:transition-none",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        keepMounted
        className="nacre-toggle [--nacre:var(--nacre-on-ink)] absolute -inset-px grid place-items-center rounded-sm bg-brand opacity-0 transition-opacity duration-200 data-checked:opacity-100 data-indeterminate:opacity-100 motion-reduce:transition-none"
      >
        {/* The tick is drawn, from its short end. */}
        <CheckIcon
          strokeWidth={3}
          className="col-start-1 row-start-1 size-[calc(var(--mark-size)*0.72)] opacity-0 transition-[stroke-dashoffset,opacity] duration-300 [stroke-dasharray:24] [stroke-dashoffset:24] group-data-checked/checkbox:opacity-100 group-data-checked/checkbox:[stroke-dashoffset:0] motion-reduce:transition-none"
        />
        <MinusIcon
          strokeWidth={3}
          className="col-start-1 row-start-1 size-[calc(var(--mark-size)*0.72)] scale-x-0 opacity-0 transition duration-200 group-data-indeterminate/checkbox:scale-x-100 group-data-indeterminate/checkbox:opacity-100 motion-reduce:transition-none"
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
